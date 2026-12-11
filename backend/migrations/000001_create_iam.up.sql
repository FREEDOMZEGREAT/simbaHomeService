
-- 1. USERS
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(20) NOT NULL UNIQUE,
    email VARCHAR(255),

    password_hash TEXT,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    phone_verified_at TIMESTAMPTZ,
    email_verified_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_users_email_unique
ON users (LOWER(email))
WHERE email IS NOT NULL;


-- 2. ROLES
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 3. PERMISSIONS
CREATE TABLE permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 4. USER ROLES
CREATE TABLE user_roles (
    user_id UUID NOT NULL REFERENCES users(id)
        ON DELETE CASCADE,

    role_id UUID NOT NULL REFERENCES roles(id)
        ON DELETE CASCADE,

    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (user_id, role_id)
);


-- 5. ROLE PERMISSIONS
CREATE TABLE role_permissions (
    role_id UUID NOT NULL REFERENCES roles(id)
        ON DELETE CASCADE,

    permission_id UUID NOT NULL REFERENCES permissions(id)
        ON DELETE CASCADE,

    PRIMARY KEY (role_id, permission_id)
);


-- 6. INDEXES
CREATE INDEX idx_user_roles_role_id
ON user_roles(role_id);

CREATE INDEX idx_role_permissions_permission_id
ON role_permissions(permission_id);


-- 7. INITIAL ROLES
INSERT INTO roles (name, description) VALUES
('customer', 'Can book home services'),
('individual_provider', 'Can offer individual services'),
('admin', 'Platform administrator'),
('support', 'Customer support staff');
