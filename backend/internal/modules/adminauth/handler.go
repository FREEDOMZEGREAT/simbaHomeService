package adminauth

import (
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"crypto/tls"
	"encoding/base64"
	"errors"
	"fmt"
	"io"
	"log"
	"math/big"
	"net"
	"net/http"
	"net/mail"
	"net/smtp"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"golang.org/x/crypto/bcrypt"

	"github.com/FREEDOMZEGREAT/simbaHomeService/backend/internal/config"
)

const (
	adminSessionCookie = "admin_session"
	challengeLifetime  = 10 * time.Minute
	sessionLifetime    = 12 * time.Hour
	maxLoginAttempts   = 5
)

type Handler struct {
	db  *pgxpool.Pool
	cfg config.AdminMFAConfig
}

type loginRequest struct {
	Email    string `json:"email" binding:"required,email,max=255"`
	Password string `json:"password" binding:"required,min=1,max=72"`
}

type verifyRequest struct {
	ChallengeToken string `json:"challenge_token" binding:"required"`
	Code           string `json:"code" binding:"required,len=6,numeric"`
}

func NewHandler(db *pgxpool.Pool, cfg config.AdminMFAConfig) *Handler {
	return &Handler{db: db, cfg: cfg}
}

func (h *Handler) RegisterRoutes(routes *gin.RouterGroup) {
	routes.POST("/login", h.Login)
	routes.POST("/verify", h.Verify)

	protected := routes.Group("")
	protected.Use(h.RequireSession())
	protected.GET("/me", h.Me)
	protected.POST("/logout", h.Logout)
}

func (h *Handler) Login(c *gin.Context) {
	var request loginRequest
	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(400, gin.H{"error": "invalid email or password"})
		return
	}

	var userID, passwordHash string
	var active, emailVerified bool
	err := h.db.QueryRow(c.Request.Context(), `
		SELECT u.id, COALESCE(u.password_hash, ''), u.is_active,
		       u.email_verified_at IS NOT NULL
		FROM users u
		JOIN user_roles ur ON ur.user_id = u.id
		JOIN roles r ON r.id = ur.role_id AND r.name = 'admin'
		WHERE LOWER(u.email) = LOWER($1)
	`, strings.TrimSpace(request.Email)).Scan(&userID, &passwordHash, &active, &emailVerified)
	if errors.Is(err, pgx.ErrNoRows) || err == nil && (!active || !emailVerified || passwordHash == "") {
		c.JSON(401, gin.H{"error": "invalid email or password"})
		return
	}
	if err != nil {
		log.Printf("admin login lookup failed: %v", err)
		c.JSON(500, gin.H{"error": "unable to sign in"})
		return
	}
	var passwordLocked bool
	err = h.db.QueryRow(c.Request.Context(), `
		SELECT EXISTS (
			SELECT 1
			FROM admin_password_attempts
			WHERE user_id = $1 AND locked_until > NOW()
		)
	`, userID).Scan(&passwordLocked)
	if err != nil {
		log.Printf("admin password attempt check failed: %v", err)
		c.JSON(500, gin.H{"error": "unable to sign in"})
		return
	}
	if passwordLocked {
		c.JSON(401, gin.H{"error": "invalid email or password"})
		return
	}
	if err := comparePassword(passwordHash, request.Password); err != nil {
		if updateErr := h.recordPasswordFailure(c, userID); updateErr != nil {
			log.Printf("admin password attempt could not be recorded: %v", updateErr)
			c.JSON(500, gin.H{"error": "unable to sign in"})
			return
		}
		c.JSON(401, gin.H{"error": "invalid email or password"})
		return
	}
	if _, err := h.db.Exec(c.Request.Context(), `
		DELETE FROM admin_password_attempts WHERE user_id = $1
	`, userID); err != nil {
		log.Printf("admin password attempt reset failed: %v", err)
		c.JSON(500, gin.H{"error": "unable to sign in"})
		return
	}

	challengeTx, err := h.db.Begin(c.Request.Context())
	if err != nil {
		log.Printf("admin MFA challenge transaction could not start: %v", err)
		c.JSON(500, gin.H{"error": "unable to sign in"})
		return
	}
	defer challengeTx.Rollback(c.Request.Context())

	var lockedUserID string
	err = challengeTx.QueryRow(c.Request.Context(), `
		SELECT id FROM users WHERE id = $1 FOR UPDATE
	`, userID).Scan(&lockedUserID)
	if err != nil {
		log.Printf("admin account could not be locked for MFA: %v", err)
		c.JSON(500, gin.H{"error": "unable to sign in"})
		return
	}

	var recentChallenges int
	err = challengeTx.QueryRow(c.Request.Context(), `
		SELECT COUNT(*)
		FROM admin_mfa_challenges
		WHERE user_id = $1 AND created_at > NOW() - INTERVAL '15 minutes'
	`, userID).Scan(&recentChallenges)
	if err != nil {
		log.Printf("admin MFA rate check failed: %v", err)
		c.JSON(500, gin.H{"error": "unable to sign in"})
		return
	}
	if recentChallenges >= maxLoginAttempts {
		c.JSON(429, gin.H{"error": "too many sign-in attempts; try again later"})
		return
	}

	challengeToken, err := randomToken()
	if err != nil {
		log.Printf("admin challenge generation failed: %v", err)
		c.JSON(500, gin.H{"error": "unable to sign in"})
		return
	}
	code, err := newCode()
	if err != nil {
		log.Printf("admin MFA code generation failed: %v", err)
		c.JSON(500, gin.H{"error": "unable to sign in"})
		return
	}
	codeHash := h.codeHash(code)

	_, err = challengeTx.Exec(c.Request.Context(), `
		INSERT INTO admin_mfa_challenges
			(user_id, challenge_token_hash, code_hash, expires_at)
		VALUES ($1, $2, $3, NOW() + ($4 * INTERVAL '1 second'))
	`, userID, tokenHash(challengeToken), codeHash[:], int64(challengeLifetime.Seconds()))
	if err != nil {
		log.Printf("admin MFA challenge could not be stored: %v", err)
		c.JSON(500, gin.H{"error": "unable to sign in"})
		return
	}
	if err := challengeTx.Commit(c.Request.Context()); err != nil {
		log.Printf("admin MFA challenge transaction could not be committed: %v", err)
		c.JSON(500, gin.H{"error": "unable to sign in"})
		return
	}

	if err := h.sendCode(request.Email, code); err != nil {
		_, revokeErr := h.db.Exec(c.Request.Context(), `
			UPDATE admin_mfa_challenges
			SET consumed_at = NOW()
			WHERE challenge_token_hash = $1
		`, tokenHash(challengeToken))
		if revokeErr != nil {
			log.Printf("failed to invalidate unsent admin MFA challenge: %v", revokeErr)
		}
		log.Printf("admin MFA email delivery failed: %v", err)
		c.JSON(503, gin.H{"error": "unable to deliver verification email"})
		return
	}

	c.JSON(200, gin.H{
		"challenge_token": challengeToken,
		"expires_in":      int(challengeLifetime.Seconds()),
	})
}

func (h *Handler) Verify(c *gin.Context) {
	var request verifyRequest
	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(400, gin.H{"error": "invalid or expired verification code"})
		return
	}

	ctx := c.Request.Context()
	tx, err := h.db.Begin(ctx)
	if err != nil {
		log.Printf("admin MFA transaction could not start: %v", err)
		c.JSON(500, gin.H{"error": "unable to verify code"})
		return
	}
	defer tx.Rollback(ctx)

	var challengeID, userID string
	var expectedHash []byte
	var attempts int
	var notExpired bool
	var consumedAt *time.Time
	err = tx.QueryRow(ctx, `
		SELECT id, user_id, code_hash, attempts, expires_at > NOW(), consumed_at
		FROM admin_mfa_challenges
		WHERE challenge_token_hash = $1
		FOR UPDATE
	`, tokenHash(request.ChallengeToken)).Scan(
		&challengeID, &userID, &expectedHash, &attempts, &notExpired, &consumedAt,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		c.JSON(401, gin.H{"error": "invalid or expired verification code"})
		return
	}
	if err != nil {
		log.Printf("admin MFA challenge lookup failed: %v", err)
		c.JSON(500, gin.H{"error": "unable to verify code"})
		return
	}
	if consumedAt != nil || !notExpired || attempts >= maxLoginAttempts {
		c.JSON(401, gin.H{"error": "invalid or expired verification code"})
		return
	}
	providedHash := h.codeHash(request.Code)
	if !hmac.Equal(expectedHash, providedHash[:]) {
		if _, err := tx.Exec(ctx, `
			UPDATE admin_mfa_challenges SET attempts = attempts + 1 WHERE id = $1
		`, challengeID); err != nil {
			log.Printf("admin MFA failed-attempt count could not be updated: %v", err)
			c.JSON(500, gin.H{"error": "unable to verify code"})
			return
		}
		if err := tx.Commit(ctx); err != nil {
			log.Printf("admin MFA failed-attempt update could not be committed: %v", err)
			c.JSON(500, gin.H{"error": "unable to verify code"})
			return
		}
		c.JSON(401, gin.H{"error": "invalid or expired verification code"})
		return
	}

	sessionToken, err := randomToken()
	if err != nil {
		log.Printf("admin session token generation failed: %v", err)
		c.JSON(500, gin.H{"error": "unable to complete sign-in"})
		return
	}
	if _, err := tx.Exec(ctx, `
		UPDATE admin_mfa_challenges SET consumed_at = NOW() WHERE id = $1
	`, challengeID); err != nil {
		log.Printf("admin MFA challenge could not be consumed: %v", err)
		c.JSON(500, gin.H{"error": "unable to complete sign-in"})
		return
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO admin_sessions (user_id, token_hash, expires_at)
		VALUES ($1, $2, NOW() + ($3 * INTERVAL '1 second'))
	`, userID, tokenHash(sessionToken), int64(sessionLifetime.Seconds())); err != nil {
		log.Printf("admin session could not be stored: %v", err)
		c.JSON(500, gin.H{"error": "unable to complete sign-in"})
		return
	}
	if err := tx.Commit(ctx); err != nil {
		log.Printf("admin sign-in transaction could not be committed: %v", err)
		c.JSON(500, gin.H{"error": "unable to complete sign-in"})
		return
	}

	c.SetSameSite(http.SameSiteStrictMode)
	c.SetCookie(
		adminSessionCookie,
		sessionToken,
		int(sessionLifetime.Seconds()),
		"/api/v1/admin",
		"",
		c.Request.TLS != nil || strings.EqualFold(c.GetHeader("X-Forwarded-Proto"), "https"),
		true,
	)
	c.JSON(200, gin.H{"success": true})
}

func (h *Handler) RequireSession() gin.HandlerFunc {
	return func(c *gin.Context) {
		rawToken, err := c.Cookie(adminSessionCookie)
		if err != nil || rawToken == "" {
			c.JSON(401, gin.H{"error": "authentication required"})
			c.Abort()
			return
		}

		var userID string
		err = h.db.QueryRow(c.Request.Context(), `
			SELECT s.user_id
			FROM admin_sessions s
			JOIN users u ON u.id = s.user_id AND u.is_active
			JOIN user_roles ur ON ur.user_id = u.id
			JOIN roles r ON r.id = ur.role_id AND r.name = 'admin'
			WHERE s.token_hash = $1
			  AND s.revoked_at IS NULL
			  AND s.expires_at > NOW()
		`, tokenHash(rawToken)).Scan(&userID)
		if errors.Is(err, pgx.ErrNoRows) {
			c.JSON(401, gin.H{"error": "authentication required"})
			c.Abort()
			return
		}
		if err != nil {
			log.Printf("admin session lookup failed: %v", err)
			c.JSON(500, gin.H{"error": "unable to authenticate"})
			c.Abort()
			return
		}

		c.Set("admin_user_id", userID)
		c.Next()
	}
}

func (h *Handler) Me(c *gin.Context) {
	c.JSON(200, gin.H{"authenticated": true})
}

func (h *Handler) Logout(c *gin.Context) {
	rawToken, err := c.Cookie(adminSessionCookie)
	if err == nil && rawToken != "" {
		if _, err := h.db.Exec(c.Request.Context(), `
			UPDATE admin_sessions
			SET revoked_at = NOW()
			WHERE token_hash = $1 AND revoked_at IS NULL
		`, tokenHash(rawToken)); err != nil {
			log.Printf("admin session revocation failed: %v", err)
			c.JSON(500, gin.H{"error": "unable to sign out"})
			return
		}
	}

	c.SetSameSite(http.SameSiteStrictMode)
	c.SetCookie(
		adminSessionCookie,
		"",
		-1,
		"/api/v1/admin",
		"",
		c.Request.TLS != nil || strings.EqualFold(c.GetHeader("X-Forwarded-Proto"), "https"),
		true,
	)
	c.JSON(200, gin.H{"success": true})
}

func (h *Handler) codeHash(code string) []byte {
	mac := hmac.New(sha256.New, h.cfg.CodePepper)
	_, _ = mac.Write([]byte(code))
	return mac.Sum(nil)
}

func (h *Handler) recordPasswordFailure(c *gin.Context, userID string) error {
	_, err := h.db.Exec(c.Request.Context(), `
		INSERT INTO admin_password_attempts (user_id, window_started_at, attempts)
		VALUES ($1, NOW(), 1)
		ON CONFLICT (user_id) DO UPDATE SET
			attempts = CASE
				WHEN admin_password_attempts.window_started_at <= NOW() - INTERVAL '15 minutes'
					THEN 1
				ELSE LEAST(admin_password_attempts.attempts + 1, $2)
			END,
			window_started_at = CASE
				WHEN admin_password_attempts.window_started_at <= NOW() - INTERVAL '15 minutes'
					THEN NOW()
				ELSE admin_password_attempts.window_started_at
			END,
			locked_until = CASE
				WHEN admin_password_attempts.window_started_at <= NOW() - INTERVAL '15 minutes'
					THEN NULL
				WHEN admin_password_attempts.attempts + 1 >= $2
					THEN NOW() + INTERVAL '15 minutes'
				ELSE admin_password_attempts.locked_until
			END
	`, userID, maxLoginAttempts)
	return err
}

func newCode() (string, error) {
	value, err := rand.Int(rand.Reader, big.NewInt(1000000))
	if err != nil {
		return "", err
	}
	return fmt.Sprintf("%06d", value.Int64()), nil
}

func randomToken() (string, error) {
	value := make([]byte, 32)
	if _, err := rand.Read(value); err != nil {
		return "", err
	}
	return base64.RawURLEncoding.EncodeToString(value), nil
}

func tokenHash(token string) []byte {
	hash := sha256.Sum256([]byte(token))
	return hash[:]
}

func (h *Handler) sendCode(recipient, code string) error {
	if h.cfg.SMTPHost == "" || h.cfg.SMTPPort == 0 ||
		h.cfg.SMTPUsername == "" || h.cfg.SMTPPassword == "" || h.cfg.SMTPFrom == "" {
		return errors.New("SMTP email delivery is not configured")
	}

	address, err := mail.ParseAddress(recipient)
	if err != nil || address.Address != recipient {
		return errors.New("administrator email address is invalid")
	}
	from, err := mail.ParseAddress(h.cfg.SMTPFrom)
	if err != nil || from.Address != h.cfg.SMTPFrom {
		return errors.New("SMTP sender address is invalid")
	}

	serverAddress := net.JoinHostPort(h.cfg.SMTPHost, strconv.Itoa(h.cfg.SMTPPort))
	connection, err := net.DialTimeout("tcp", serverAddress, 10*time.Second)
	if err != nil {
		return err
	}
	defer connection.Close()
	if err := connection.SetDeadline(time.Now().Add(15 * time.Second)); err != nil {
		return err
	}

	client, err := smtp.NewClient(connection, h.cfg.SMTPHost)
	if err != nil {
		return err
	}
	defer client.Close()

	if ok, _ := client.Extension("STARTTLS"); !ok {
		return errors.New("SMTP server does not support required STARTTLS")
	}
	if err := client.StartTLS(&tls.Config{
		ServerName: h.cfg.SMTPHost,
		MinVersion: tls.VersionTLS12,
	}); err != nil {
		return err
	}
	auth := smtp.PlainAuth("", h.cfg.SMTPUsername, h.cfg.SMTPPassword, h.cfg.SMTPHost)
	if err := client.Auth(auth); err != nil {
		return err
	}
	if err := client.Mail(from.Address); err != nil {
		return err
	}
	if err := client.Rcpt(address.Address); err != nil {
		return err
	}

	body := fmt.Sprintf(
		"To: %s\r\nFrom: %s\r\nSubject: Admin sign-in verification code\r\n"+
			"MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n"+
			"Your administrator sign-in code is %s. It expires in 10 minutes. "+
			"If you did not try to sign in, you can ignore this email.\r\n",
		address.Address,
		from.Address,
		code,
	)
	writer, err := client.Data()
	if err != nil {
		return err
	}
	if _, err := io.WriteString(writer, body); err != nil {
		_ = writer.Close()
		return err
	}
	if err := writer.Close(); err != nil {
		return err
	}
	return client.Quit()
}

func comparePassword(encoded, candidate string) error {
	if strings.HasPrefix(encoded, "$2a$") ||
		strings.HasPrefix(encoded, "$2b$") ||
		strings.HasPrefix(encoded, "$2y$") {
		return bcrypt.CompareHashAndPassword([]byte(encoded), []byte(candidate))
	}
	return errors.New("unsupported password hash")
}
