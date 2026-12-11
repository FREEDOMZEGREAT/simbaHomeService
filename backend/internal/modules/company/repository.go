package company

import (
	"context"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Repository struct {
	DB *pgxpool.Pool
}

func NewRepository(db *pgxpool.Pool) *Repository {
	return &Repository{
		DB: db,
	}
}

func (r *Repository) CreateCompany(
	ctx context.Context,
	tx pgx.Tx,
	input CreateCompanyInput,
	userID string,
) (*Company, error) {

	company := &Company{}

	query := `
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
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING
            id,
            name,
            registration_number,
            description,
            phone,
            email,
            address,
            city,
            verification_status,
            created_by_user_id,
            created_at,
            updated_at
    `

	err := tx.QueryRow(
		ctx,
		query,
		input.Name,
		input.RegistrationNumber,
		input.Description,
		input.Phone,
		input.Email,
		input.Address,
		input.City,
		userID,
	).Scan(
		&company.ID,
		&company.Name,
		&company.RegistrationNumber,
		&company.Description,
		&company.Phone,
		&company.Email,
		&company.Address,
		&company.City,
		&company.VerificationStatus,
		&company.CreatedByUserID,
		&company.CreatedAt,
		&company.UpdatedAt,
	)

	if err != nil {
		return nil, err
	}

	return company, nil
}

// Create inserts a new company inside a database transaction.
func (r *Repository) Create(
	ctx context.Context,
	tx pgx.Tx,
	company *Company,
) error {
	query := `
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
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
		RETURNING
			id,
			verification_status,
			created_at,
			updated_at
	`

	return tx.QueryRow(
		ctx,
		query,
		company.Name,
		company.RegistrationNumber,
		company.Description,
		company.Phone,
		company.Email,
		company.Address,
		company.City,
		company.CreatedByUserID,
	).Scan(
		&company.ID,
		&company.VerificationStatus,
		&company.CreatedAt,
		&company.UpdatedAt,
	)
}

// GetByID retrieves one company by its ID.
func (r *Repository) GetByID(
	ctx context.Context,
	companyID string,
) (*Company, error) {
	query := `
		SELECT
			id,
			name,
			COALESCE(registration_number, ''),
			COALESCE(description, ''),
			COALESCE(phone, ''),
			COALESCE(email, ''),
			COALESCE(address, ''),
			COALESCE(city, ''),
			verification_status,
			created_by_user_id,
			created_at,
			updated_at
		FROM companies
		WHERE id = $1
	`

	var company Company

	err := r.DB.QueryRow(ctx, query, companyID).Scan(
		&company.ID,
		&company.Name,
		&company.RegistrationNumber,
		&company.Description,
		&company.Phone,
		&company.Email,
		&company.Address,
		&company.City,
		&company.VerificationStatus,
		&company.CreatedByUserID,
		&company.CreatedAt,
		&company.UpdatedAt,
	)

	if err != nil {
		return nil, err
	}

	return &company, nil
}

// ListByUser retrieves companies where the user has membership.
func (r *Repository) ListByUser(
	ctx context.Context,
	userID string,
) ([]Company, error) {
	query := `
		SELECT
			c.id,
			c.name,
			COALESCE(c.registration_number, ''),
			COALESCE(c.description, ''),
			COALESCE(c.phone, ''),
			COALESCE(c.email, ''),
			COALESCE(c.address, ''),
			COALESCE(c.city, ''),
			c.verification_status,
			c.created_by_user_id,
			c.created_at,
			c.updated_at
		FROM companies c
		INNER JOIN company_users cu
			ON cu.company_id = c.id
		WHERE cu.user_id = $1
		  AND cu.membership_status = 'active'
		ORDER BY c.created_at DESC
	`

	rows, err := r.DB.Query(ctx, query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	companies := make([]Company, 0)

	for rows.Next() {
		var company Company

		err := rows.Scan(
			&company.ID,
			&company.Name,
			&company.RegistrationNumber,
			&company.Description,
			&company.Phone,
			&company.Email,
			&company.Address,
			&company.City,
			&company.VerificationStatus,
			&company.CreatedByUserID,
			&company.CreatedAt,
			&company.UpdatedAt,
		)

		if err != nil {
			return nil, err
		}

		companies = append(companies, company)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return companies, nil
}
