# Simba Home Services

## Platform roles and workflows

- **Platform administrators** control the platform. Admin sign-in requires a password followed by a one-time code emailed to the account's verified email address. The API does not issue an admin session after password-only authentication.
- **Provider companies** register and remain pending until verified. Company memberships use `(company_id, user_id)` as their key, so one worker can belong to multiple providers. Company roles and invitations are modeled separately from platform roles.
- **Customers** do not need an account to order. `POST /api/v1/guest-orders` stores the service request and contact details without creating a `users` or `customer_profiles` row. No public customer-registration endpoint is provided.

The provider/company tables, verification statuses, memberships, roles, and invitation storage are present. Provider registration, staff-management, and verification API routes are not yet wired to the server; the admin Providers page currently uses local mock data. Do not treat those workflows as live until their API and authorization checks are implemented.

## Database

Apply migrations in numeric order to a new PostgreSQL database:

```powershell
psql -h localhost -U $env:POSTGRES_USER -d $env:POSTGRES_DB -f backend/migrations/000001_create_iam.up.sql
psql -h localhost -U $env:POSTGRES_USER -d $env:POSTGRES_DB -f backend/migrations/000002_create_profiles.up.sql
psql -h localhost -U $env:POSTGRES_USER -d $env:POSTGRES_DB -f backend/migrations/000003_company_access.up.sql
psql -h localhost -U $env:POSTGRES_USER -d $env:POSTGRES_DB -f backend/migrations/000004_admin_mfa_and_guest_orders.up.sql
```

The repository does not currently include a migration runner. Back up the database before applying schema changes to an existing deployment.

## Create the first administrator

After PostgreSQL is running and migrations `000001` through `000004` have been applied, run this once from the `backend` directory:

```powershell
go run ./cmd/create-admin
```

The command prompts for the administrator's name, phone, email, and password. Password input is hidden, and the password is stored as a bcrypt hash. It refuses to run if an administrator already exists. Use a trusted local terminal and an email inbox you control; the first sign-in also requires the email verification code.

To change an existing administrator's password, run `go run ./cmd/create-admin --change-password` from the same directory. It prompts for the admin email and new password, then revokes that account's existing sessions and pending verification codes.

## Administrator email verification

Copy `backend/.env.example` to `backend/.env` and set the database values, SMTP credentials, sender address, and `ADMIN_ORIGIN`. Set `CUSTOMER_ORIGIN` to the exact customer-site origin if its browser app is hosted separately. The SMTP server must support STARTTLS. Set `MFA_CODE_PEPPER` to a random secret of at least 32 bytes and keep it outside source control. The API refuses to start if the email-MFA configuration is missing or invalid. For a non-default API URL, set the admin frontend's `VITE_API_URL` to the API base ending at `/api/v1`.

Admin codes expire after 10 minutes, allow at most five guesses, and are stored as keyed hashes. Successful verification creates a 12-hour server-side session; the browser receives only an HttpOnly, SameSite=Strict cookie, with Secure enabled for HTTPS. Admin accounts must have a verified email before the admin role can be assigned.

Email-based second factor depends on the security of the administrator's mailbox. Use unique administrator passwords and secure the email account with its own MFA. An authenticator-app factor is a stronger future option if the platform needs phishing-resistant authentication.

## Guest orders

Example request:

```json
{
  "customer_name": "Example Customer",
  "customer_phone": "+251900000000",
  "customer_email": "customer@example.com",
  "service_description": "Repair a leaking kitchen tap",
  "service_address": "Example street, house 10",
  "city": "Addis Ababa",
  "preferred_time": "2026-12-15T09:00:00Z"
}
```

The email and preferred time are optional. This endpoint accepts requests without customer accounts; deploy an edge/API rate limit and define a contact-data retention policy before making it publicly available.
