package config

import (
	"fmt"
	"net/mail"
	"net/url"
	"os"
	"strconv"
)

type AdminMFAConfig struct {
	SMTPHost     string
	SMTPPort     int
	SMTPUsername string
	SMTPPassword string
	SMTPFrom     string
	CodePepper   []byte
}

func LoadAdminMFA() (AdminMFAConfig, error) {
	port, err := strconv.Atoi(os.Getenv("SMTP_PORT"))
	if err != nil || port < 1 || port > 65535 {
		return AdminMFAConfig{}, fmt.Errorf("SMTP_PORT must be a valid TCP port")
	}

	cfg := AdminMFAConfig{
		SMTPHost:     os.Getenv("SMTP_HOST"),
		SMTPPort:     port,
		SMTPUsername: os.Getenv("SMTP_USERNAME"),
		SMTPPassword: os.Getenv("SMTP_PASSWORD"),
		SMTPFrom:     os.Getenv("SMTP_FROM"),
		CodePepper:   []byte(os.Getenv("MFA_CODE_PEPPER")),
	}

	if cfg.SMTPHost == "" || cfg.SMTPUsername == "" || cfg.SMTPPassword == "" {
		return AdminMFAConfig{}, fmt.Errorf("SMTP_HOST, SMTP_USERNAME, and SMTP_PASSWORD are required")
	}
	if len(cfg.CodePepper) < 32 {
		return AdminMFAConfig{}, fmt.Errorf("MFA_CODE_PEPPER must contain at least 32 bytes")
	}
	address, err := mail.ParseAddress(cfg.SMTPFrom)
	if err != nil || address.Address != cfg.SMTPFrom {
		return AdminMFAConfig{}, fmt.Errorf("SMTP_FROM must be a valid email address")
	}

	return cfg, nil
}

func LoadAdminOrigin() (string, error) {
	origin := os.Getenv("ADMIN_ORIGIN")
	if origin == "" {
		origin = "http://localhost:5173"
	}
	return validateOrigin("ADMIN_ORIGIN", origin)
}

func LoadCustomerOrigin() (string, error) {
	origin := os.Getenv("CUSTOMER_ORIGIN")
	if origin == "" {
		return "", nil
	}
	return validateOrigin("CUSTOMER_ORIGIN", origin)
}

func validateOrigin(name, origin string) (string, error) {
	parsed, err := url.Parse(origin)
	if err != nil || parsed.Scheme == "" || parsed.Host == "" ||
		parsed.User != nil || parsed.Path != "" || parsed.RawQuery != "" || parsed.Fragment != "" {
		return "", fmt.Errorf("%s must be an origin without a path", name)
	}
	if parsed.Scheme != "https" && parsed.Scheme != "http" {
		return "", fmt.Errorf("%s must use HTTP or HTTPS", name)
	}
	if parsed.Scheme != "https" && parsed.Hostname() != "localhost" &&
		parsed.Hostname() != "127.0.0.1" {
		return "", fmt.Errorf("%s must use HTTPS outside local development", name)
	}
	return origin, nil
}
