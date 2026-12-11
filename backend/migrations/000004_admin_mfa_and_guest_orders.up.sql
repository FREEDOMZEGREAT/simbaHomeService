-- Admin accounts must have a verified email address before receiving the
-- administrator role. Email verification is then required for every admin
-- sign-in through the admin authentication endpoints.
CREATE OR REPLACE FUNCTION require_verified_admin_email()
RETURNS TRIGGER AS $$
DECLARE
    admin_role_id UUID;
    target_user_id UUID;
BEGIN
    SELECT id INTO admin_role_id
    FROM roles
    WHERE name = 'admin';

    IF TG_TABLE_NAME = 'user_roles' THEN
        IF NEW.role_id = admin_role_id AND EXISTS (
            SELECT 1
            FROM users u
            WHERE u.id = NEW.user_id
              AND (u.email IS NULL OR u.email_verified_at IS NULL)
        ) THEN
            RAISE EXCEPTION 'administrator accounts require a verified email address';
        END IF;
    ELSE
        target_user_id := NEW.id;

        IF OLD.email IS DISTINCT FROM NEW.email
           AND EXISTS (
                SELECT 1
                FROM user_roles ur
                WHERE ur.user_id = target_user_id
                  AND ur.role_id = admin_role_id
           ) THEN
            RAISE EXCEPTION 'remove the administrator role before changing its email address';
        END IF;

        IF EXISTS (
            SELECT 1
            FROM user_roles ur
            WHERE ur.user_id = target_user_id
              AND ur.role_id = admin_role_id
        ) AND (NEW.email IS NULL OR NEW.email_verified_at IS NULL) THEN
            RAISE EXCEPTION 'administrator accounts require a verified email address';
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER require_verified_admin_email_on_role
BEFORE INSERT OR UPDATE ON user_roles
FOR EACH ROW EXECUTE FUNCTION require_verified_admin_email();

CREATE TRIGGER require_verified_admin_email_on_user
BEFORE UPDATE OF email, email_verified_at ON users
FOR EACH ROW EXECUTE FUNCTION require_verified_admin_email();

CREATE TABLE admin_mfa_challenges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    challenge_token_hash BYTEA NOT NULL UNIQUE,
    code_hash BYTEA NOT NULL,
    attempts SMALLINT NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 5),
    expires_at TIMESTAMPTZ NOT NULL,
    consumed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_admin_mfa_challenges_user_created
ON admin_mfa_challenges(user_id, created_at DESC);

CREATE TABLE admin_password_attempts (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    window_started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    attempts SMALLINT NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 5),
    locked_until TIMESTAMPTZ
);

CREATE TABLE admin_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash BYTEA NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_admin_sessions_user_active
ON admin_sessions(user_id, expires_at)
WHERE revoked_at IS NULL;

CREATE TABLE guest_service_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_name VARCHAR(150) NOT NULL,
    customer_phone VARCHAR(30) NOT NULL,
    customer_email VARCHAR(255),
    service_description TEXT NOT NULL,
    service_address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    preferred_time TIMESTAMPTZ,
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'accepted', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_guest_service_orders_status_created
ON guest_service_orders(status, created_at DESC);
