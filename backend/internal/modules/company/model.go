package company

import "time"

// Company represents a registered service company.
type Company struct {
	ID                 string    `json:"id"`
	Name               string    `json:"name"`
	RegistrationNumber string    `json:"registration_number,omitempty"`
	Description        string    `json:"description,omitempty"`
	Phone              string    `json:"phone,omitempty"`
	Email              string    `json:"email,omitempty"`
	Address            string    `json:"address,omitempty"`
	City               string    `json:"city,omitempty"`
	VerificationStatus string    `json:"verification_status"`
	CreatedByUserID    string    `json:"created_by_user_id"`
	CreatedAt          time.Time `json:"created_at"`
	UpdatedAt          time.Time `json:"updated_at"`
}

// CompanyRole represents a role inside a company.
type CompanyRole struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	Description string `json:"description,omitempty"`
}

// CompanyMember represents a user's membership in a company.
type CompanyMember struct {
	CompanyID        string    `json:"company_id"`
	UserID           string    `json:"user_id"`
	CompanyRoleID    string    `json:"company_role_id"`
	RoleName         string    `json:"role_name"`
	MembershipStatus string    `json:"membership_status"`
	JoinedAt         time.Time `json:"joined_at"`
}

// CompanyInvitation represents an invitation to join a company.
type CompanyInvitation struct {
	ID              string     `json:"id"`
	CompanyID       string     `json:"company_id"`
	InvitedByUserID string     `json:"invited_by_user_id"`
	CompanyRoleID   string     `json:"company_role_id"`
	InvitedEmail    *string    `json:"invited_email,omitempty"`
	InvitedPhone    *string    `json:"invited_phone,omitempty"`
	ExpiresAt       time.Time  `json:"expires_at"`
	AcceptedAt      *time.Time `json:"accepted_at,omitempty"`
	RevokedAt       *time.Time `json:"revoked_at,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
}
