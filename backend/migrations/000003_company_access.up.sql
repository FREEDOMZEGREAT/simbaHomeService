
-- =========================================
-- 1. COMPANY ROLES
-- =========================================

CREATE TABLE company_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(30) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO company_roles (name, description) VALUES
('owner', 'Full company ownership and control'),
('admin', 'Company administration'),
('manager', 'Operational management'),
('staff', 'Limited operational access');


-- =========================================
-- 2. COMPANY PERMISSIONS
-- =========================================

CREATE TABLE company_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT
);

INSERT INTO company_permissions (name, description) VALUES
('company.view', 'View company information'),
('company.update', 'Update company information'),
('company.delete', 'Delete company'),
('staff.invite', 'Invite company members'),
('staff.manage', 'Manage company members'),
('booking.view', 'View company bookings'),
('booking.manage', 'Manage company bookings'),
('finance.view', 'View company financial information');


-- =========================================
-- 3. ROLE PERMISSIONS
-- =========================================

CREATE TABLE company_role_permissions (
    company_role_id UUID NOT NULL
        REFERENCES company_roles(id) ON DELETE CASCADE,

    permission_id UUID NOT NULL
        REFERENCES company_permissions(id) ON DELETE CASCADE,

    PRIMARY KEY (company_role_id, permission_id)
);

-- Owner gets all permissions.
INSERT INTO company_role_permissions (
    company_role_id,
    permission_id
)
SELECT r.id, p.id
FROM company_roles r
CROSS JOIN company_permissions p
WHERE r.name = 'owner';

-- Admin gets all except company.delete.
INSERT INTO company_role_permissions (
    company_role_id,
    permission_id
)
SELECT r.id, p.id
FROM company_roles r
CROSS JOIN company_permissions p
WHERE r.name = 'admin'
AND p.name <> 'company.delete';

-- Manager permissions.
INSERT INTO company_role_permissions (
    company_role_id,
    permission_id
)
SELECT r.id, p.id
FROM company_roles r
CROSS JOIN company_permissions p
WHERE r.name = 'manager'
AND p.name IN (
    'company.view',
    'booking.view',
    'booking.manage'
);

-- Staff permissions.
INSERT INTO company_role_permissions (
    company_role_id,
    permission_id
)
SELECT r.id, p.id
FROM company_roles r
CROSS JOIN company_permissions p
WHERE r.name = 'staff'
AND p.name IN (
    'company.view',
    'booking.view'
);


-- =========================================
-- 4. UPDATE COMPANY MEMBERSHIPS
-- =========================================

ALTER TABLE company_users
DROP CONSTRAINT IF EXISTS company_users_company_role_check;

ALTER TABLE company_users
ADD COLUMN company_role_id UUID;

UPDATE company_users cu
SET company_role_id = cr.id
FROM company_roles cr
WHERE cr.name = cu.company_role;

-- Stop if any old membership could not be mapped.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM company_users
        WHERE company_role_id IS NULL
    ) THEN
        RAISE EXCEPTION 'Could not map all existing company roles';
    END IF;
END $$;

ALTER TABLE company_users
ALTER COLUMN company_role_id SET NOT NULL;

ALTER TABLE company_users
ADD CONSTRAINT fk_company_users_role
FOREIGN KEY (company_role_id)
REFERENCES company_roles(id)
ON DELETE RESTRICT;

ALTER TABLE company_users
DROP COLUMN company_role;


-- =========================================
-- 5. COMPANY INVITATIONS
-- =========================================

CREATE TABLE company_invitations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    company_id UUID NOT NULL
        REFERENCES companies(id) ON DELETE CASCADE,

    invited_by_user_id UUID NOT NULL
        REFERENCES users(id) ON DELETE RESTRICT,

    company_role_id UUID NOT NULL
        REFERENCES company_roles(id) ON DELETE RESTRICT,

    invited_email VARCHAR(255),
    invited_phone VARCHAR(20),

    token_hash BYTEA NOT NULL UNIQUE,

    expires_at TIMESTAMPTZ NOT NULL,

    accepted_at TIMESTAMPTZ,
    accepted_by_user_id UUID
        REFERENCES users(id) ON DELETE RESTRICT,

    revoked_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (
        invited_email IS NOT NULL
        OR invited_phone IS NOT NULL
    ),

    CHECK (
        (accepted_at IS NULL AND accepted_by_user_id IS NULL)
        OR
        (accepted_at IS NOT NULL AND accepted_by_user_id IS NOT NULL)
    ),

    CHECK (
        accepted_at IS NULL OR revoked_at IS NULL
    )
);

CREATE INDEX idx_company_invitations_company
ON company_invitations(company_id);

CREATE INDEX idx_company_invitations_expiry
ON company_invitations(expires_at);
