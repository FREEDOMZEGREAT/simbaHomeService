package company

import "context"

func (s *Service) HasPermission(
	ctx context.Context,
	userID string,
	companyID string,
	permission string,
) (bool, error) {

	var allowed bool

	err := s.DB.QueryRow(ctx, `
        SELECT EXISTS (
            SELECT 1
            FROM company_users cu

            JOIN company_role_permissions crp
                ON crp.company_role_id = cu.company_role_id

            JOIN company_permissions cp
                ON cp.id = crp.permission_id

            WHERE cu.user_id = $1
              AND cu.company_id = $2
              AND cu.membership_status = 'active'
              AND cp.name = $3
        )
    `, userID, companyID, permission).Scan(&allowed)

	return allowed, err
}
