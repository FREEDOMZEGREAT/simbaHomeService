package main

import "testing"

func TestValidateInput(t *testing.T) {
	validPassword := []byte("a-unique-password-longer-than-12")
	if err := validateInput("Admin Name", "+251900000000", "admin@example.com", validPassword); err != nil {
		t.Fatalf("valid input rejected: %v", err)
	}

	if err := validateInput("Admin Name", "+251900000000", "not-an-email", validPassword); err == nil {
		t.Fatal("invalid email was accepted")
	}
	if err := validateInput("Admin Name", "+251900000000", "admin@example.com", []byte("short")); err == nil {
		t.Fatal("short password was accepted")
	}
}
