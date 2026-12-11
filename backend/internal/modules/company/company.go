package company

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
)

func GenerateInvitationToken() (string, []byte, error) {
	randomBytes := make([]byte, 32)

	if _, err := rand.Read(randomBytes); err != nil {
		return "", nil, err
	}

	token := base64.RawURLEncoding.EncodeToString(randomBytes)
	tokenHash := sha256.Sum256([]byte(token))

	return token, tokenHash[:], nil
}
