package main

import (
	"bufio"
	"bytes"
	"context"
	"errors"
	"fmt"
	"io"
	"net/mail"
	"os"
	"strings"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
	"github.com/joho/godotenv"
	"golang.org/x/crypto/bcrypt"
	"golang.org/x/term"

	"github.com/FREEDOMZEGREAT/simbaHomeService/backend/internal/database"
)

func main() {
	if err := run(); err != nil {
		fmt.Fprintf(os.Stderr, "Admin setup failed: %v\n", err)
		os.Exit(1)
	}
}

func run() error {
	if err := godotenv.Load(); err != nil {
		var pathErr *os.PathError
		if !errors.As(err, &pathErr) || !errors.Is(pathErr.Err, os.ErrNotExist) {
			return fmt.Errorf("could not load .env: %w", err)
		}
		fmt.Fprintln(os.Stderr, "Warning: .env not found; using process environment")
	}
	if len(os.Args) == 2 && os.Args[1] == "--change-password" {
		return changeAdminPassword()
	}
	if len(os.Args) != 1 {
		return errors.New("usage: go run ./cmd/create-admin [--change-password]")
	}

	reader := bufio.NewReader(os.Stdin)
	fullName, err := readLine(reader, "Administrator full name: ")
	if err != nil {
		return err
	}
	phone, err := readLine(reader, "Phone number: ")
	if err != nil {
		return err
	}
	email, err := readLine(reader, "Administrator email: ")
	if err != nil {
		return err
	}

	password, err := readSecret("Choose a password (12-72 bytes): ")
	if err != nil {
		return err
	}
	defer clear(password)

	confirmation, err := readSecret("Confirm password: ")
	if err != nil {
		return err
	}
	defer clear(confirmation)
	if !bytes.Equal(password, confirmation) {
		return errors.New("passwords do not match")
	}
	if err := validateInput(fullName, phone, email, password); err != nil {
		return err
	}

	passwordHash, err := bcrypt.GenerateFromPassword(password, bcrypt.DefaultCost)
	if err != nil {
		return fmt.Errorf("could not secure password: %w", err)
	}

	db, err := database.ConnectPostgres()
	if err != nil {
		return fmt.Errorf("database connection failed: %w", err)
	}
	defer db.Close()

	ctx := context.Background()
	tx, err := db.Begin(ctx)
	if err != nil {
		return fmt.Errorf("could not start setup transaction: %w", err)
	}
	defer tx.Rollback(ctx)

	var adminRoleID string
	if err := tx.QueryRow(ctx, `
		SELECT id FROM roles WHERE name = 'admin' FOR UPDATE
	`).Scan(&adminRoleID); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return errors.New("admin role is missing; apply the database migrations first")
		}
		return fmt.Errorf("could not find admin role: %w", err)
	}

	var adminExists bool
	if err := tx.QueryRow(ctx, `
		SELECT EXISTS (
			SELECT 1
			FROM user_roles
			WHERE role_id = $1
		)
	`, adminRoleID).Scan(&adminExists); err != nil {
		return fmt.Errorf("could not check for existing administrators: %w", err)
	}
	if adminExists {
		return errors.New("an administrator already exists; bootstrap is only for the first admin")
	}

	var userID string
	if err := tx.QueryRow(ctx, `
		INSERT INTO users (
			full_name, phone, email, password_hash, email_verified_at
		)
		VALUES ($1, $2, $3, $4, NOW())
		RETURNING id
	`, fullName, phone, email, string(passwordHash)).Scan(&userID); err != nil {
		return fmt.Errorf("could not create administrator account: %w", err)
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)
	`, userID, adminRoleID); err != nil {
		return fmt.Errorf("could not assign administrator role: %w", err)
	}
	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("could not finish administrator setup: %w", err)
	}

	fmt.Printf("Created the first administrator account for %s.\n", email)
	fmt.Println("You can now sign in with that email and the password you entered.")
	return nil
}

func readLine(reader *bufio.Reader, prompt string) (string, error) {
	fmt.Print(prompt)
	value, err := reader.ReadString('\n')
	if err != nil && !errors.Is(err, io.EOF) {
		return "", err
	}
	if errors.Is(err, io.EOF) && value == "" {
		return "", errors.New("input ended before all account details were entered")
	}
	return strings.TrimSpace(value), nil
}

func readSecret(prompt string) ([]byte, error) {
	fmt.Print(prompt)
	password, err := term.ReadPassword(int(os.Stdin.Fd()))
	fmt.Println()
	if err != nil {
		return nil, errors.New("password must be entered in an interactive terminal")
	}
	return password, nil
}

func validateInput(fullName, phone, email string, password []byte) error {
	if utf8.RuneCountInString(fullName) < 2 || utf8.RuneCountInString(fullName) > 150 {
		return errors.New("full name must be between 2 and 150 characters")
	}
	if len(phone) < 5 || len(phone) > 20 {
		return errors.New("phone number must be between 5 and 20 characters")
	}
	address, err := mail.ParseAddress(email)
	if err != nil || address.Address != email || len(email) > 255 {
		return errors.New("enter a valid email address")
	}
	if err := validatePassword(password); err != nil {
		return err
	}
	return nil
}

func validatePassword(password []byte) error {
	if len(password) < 12 || len(password) > 72 {
		return errors.New("password must be between 12 and 72 bytes")
	}
	return nil
}

func changeAdminPassword() error {
	reader := bufio.NewReader(os.Stdin)
	email, err := readLine(reader, "Administrator email: ")
	if err != nil {
		return err
	}
	if address, err := mail.ParseAddress(email); err != nil || address.Address != email {
		return errors.New("enter a valid email address")
	}

	password, err := readSecret("Choose a new password (12-72 bytes): ")
	if err != nil {
		return err
	}
	defer clear(password)
	confirmation, err := readSecret("Confirm new password: ")
	if err != nil {
		return err
	}
	defer clear(confirmation)
	if !bytes.Equal(password, confirmation) {
		return errors.New("passwords do not match")
	}
	if err := validatePassword(password); err != nil {
		return err
	}

	passwordHash, err := bcrypt.GenerateFromPassword(password, bcrypt.DefaultCost)
	if err != nil {
		return fmt.Errorf("could not secure password: %w", err)
	}

	db, err := database.ConnectPostgres()
	if err != nil {
		return fmt.Errorf("database connection failed: %w", err)
	}
	defer db.Close()

	ctx := context.Background()
	tx, err := db.Begin(ctx)
	if err != nil {
		return fmt.Errorf("could not start password-change transaction: %w", err)
	}
	defer tx.Rollback(ctx)

	var userID, oldPasswordHash string
	err = tx.QueryRow(ctx, `
		SELECT u.id, COALESCE(u.password_hash, '')
		FROM users u
		JOIN user_roles ur ON ur.user_id = u.id
		JOIN roles r ON r.id = ur.role_id AND r.name = 'admin'
		WHERE LOWER(u.email) = LOWER($1)
		  AND u.is_active
		  AND u.email_verified_at IS NOT NULL
		FOR UPDATE OF u
	`, email).Scan(&userID, &oldPasswordHash)
	if errors.Is(err, pgx.ErrNoRows) {
		return errors.New("no active administrator with that verified email was found")
	}
	if err != nil {
		return fmt.Errorf("could not find administrator account: %w", err)
	}
	if oldPasswordHash != "" &&
		bcrypt.CompareHashAndPassword([]byte(oldPasswordHash), password) == nil {
		return errors.New("new password must be different from the current password")
	}

	if _, err := tx.Exec(ctx, `
		UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2
	`, string(passwordHash), userID); err != nil {
		return fmt.Errorf("could not update administrator password: %w", err)
	}
	if _, err := tx.Exec(ctx, `
		UPDATE admin_sessions SET revoked_at = NOW()
		WHERE user_id = $1 AND revoked_at IS NULL
	`, userID); err != nil {
		return fmt.Errorf("could not revoke administrator sessions: %w", err)
	}
	if _, err := tx.Exec(ctx, `
		UPDATE admin_mfa_challenges SET consumed_at = NOW()
		WHERE user_id = $1 AND consumed_at IS NULL
	`, userID); err != nil {
		return fmt.Errorf("could not invalidate pending verification codes: %w", err)
	}
	if _, err := tx.Exec(ctx, `
		DELETE FROM admin_password_attempts WHERE user_id = $1
	`, userID); err != nil {
		return fmt.Errorf("could not reset administrator sign-in attempts: %w", err)
	}
	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("could not finish password change: %w", err)
	}

	fmt.Println("Administrator password changed; all existing sessions were signed out.")
	return nil
}
