package adminauth

import (
	"bytes"
	"regexp"
	"testing"

	"github.com/FREEDOMZEGREAT/simbaHomeService/backend/internal/config"
)

func TestNewCodeIsSixDecimalDigits(t *testing.T) {
	pattern := regexp.MustCompile(`^[0-9]{6}$`)
	for range 100 {
		code, err := newCode()
		if err != nil {
			t.Fatalf("newCode() error = %v", err)
		}
		if !pattern.MatchString(code) {
			t.Fatalf("newCode() = %q, want six decimal digits", code)
		}
	}
}

func TestCodeHashIsKeyed(t *testing.T) {
	first := NewHandler(nil, config.AdminMFAConfig{CodePepper: []byte("first-test-pepper-with-32-bytes!!")})
	second := NewHandler(nil, config.AdminMFAConfig{CodePepper: []byte("second-test-pepper-with-32-bytes")})

	if bytes.Equal(first.codeHash("123456"), second.codeHash("123456")) {
		t.Fatal("same code hashed with different peppers should not match")
	}
	if !bytes.Equal(first.codeHash("123456"), first.codeHash("123456")) {
		t.Fatal("same code and pepper should produce a stable digest")
	}
}
