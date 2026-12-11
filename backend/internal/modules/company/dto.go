package company

import "time"

// CreateCompanyRequest contains fields supplied by the client.
type CreateCompanyRequest struct {
	Name               string `json:"name" binding:"required,min=2,max=200"`
	RegistrationNumber string `json:"registration_number" binding:"omitempty,max=100"`
	Description        string `json:"description" binding:"omitempty,max=2000"`
	Phone              string `json:"phone" binding:"omitempty,max=20"`
	Email              string `json:"email" binding:"omitempty,email,max=255"`
	Address            string `json:"address" binding:"omitempty,max=500"`
	City               string `json:"city" binding:"omitempty,max=100"`
}

// CreateCompanyResponse is returned after successful creation.
type CreateCompanyResponse struct {
	ID                 string    `json:"id"`
	Name               string    `json:"name"`
	VerificationStatus string    `json:"verification_status"`
	CreatedAt          time.Time `json:"created_at"`
}

// InviteStaffRequest contains invitation details.
type InviteStaffRequest struct {
	Email string `json:"email" binding:"omitempty,email,max=255"`
	Phone string `json:"phone" binding:"omitempty,max=20"`
	Role  string `json:"role" binding:"required,oneof=admin manager staff"`
}

// AcceptInvitationRequest contains the invitation token.
type AcceptInvitationRequest struct {
	Token string `json:"token" binding:"required"`
}

// UpdateMemberRoleRequest changes a member's company role.
type UpdateMemberRoleRequest struct {
	Role string `json:"role" binding:"required,oneof=admin manager staff"`
}
