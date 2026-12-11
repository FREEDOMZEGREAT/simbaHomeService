package company

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5/pgxpool"
)

type Service struct {
	DB *pgxpool.Pool
}

type CreateCompanyInput struct {
	Name               string
	RegistrationNumber string
	Description        string
	Phone              string
	Email              string
	Address            string
	City               string
}

func NewService(db *pgxpool.Pool) *Service {
	return &Service{DB: db}
}

func (s *Service) CreateCompany(
	ctx context.Context,
	userID string,
	input CreateCompanyInput,
) (string, error) {

	if input.Name == "" {
		return "", errors.New("company name is required")
	}

	tx, err := s.DB.Begin(ctx)
	if err != nil {
		return "", err
	}
	defer tx.Rollback(ctx)

	var companyID string

	err = tx.QueryRow(ctx, `
        INSERT INTO companies (
            name,
            registration_number,
            description,
            phone,
            email,
            address,
            city,
            created_by_user_id
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
        RETURNING id
    `,
		input.Name,
		input.RegistrationNumber,
		input.Description,
		input.Phone,
		input.Email,
		input.Address,
		input.City,
		userID,
	).Scan(&companyID)

	if err != nil {
		return "", err
	}

	// Automatically make the creator the company owner.
	_, err = tx.Exec(ctx, `
        INSERT INTO company_users (
            company_id,
            user_id,
            company_role_id
        )
        SELECT $1, $2, id
        FROM company_roles
        WHERE name = 'owner'
    `, companyID, userID)

	if err != nil {
		return "", err
	}

	if err := tx.Commit(ctx); err != nil {
		return "", err
	}

	return companyID, nil
}
