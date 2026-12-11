
-- =========================================
-- 1. CUSTOMER PROFILES
-- =========================================

CREATE TABLE customer_profiles (
    user_id UUID PRIMARY KEY
        REFERENCES users(id) ON DELETE CASCADE,

    default_address TEXT,
    city VARCHAR(100),
    preferences JSONB NOT NULL DEFAULT '{}'::jsonb,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =========================================
-- 2. INDIVIDUAL PROVIDER PROFILES
-- =========================================

CREATE TABLE provider_profiles (
    user_id UUID PRIMARY KEY
        REFERENCES users(id) ON DELETE CASCADE,

    bio TEXT,
    years_of_experience INTEGER NOT NULL DEFAULT 0
        CHECK (years_of_experience >= 0),

    verification_status VARCHAR(30) NOT NULL DEFAULT 'pending'
        CHECK (
            verification_status IN (
                'pending',
                'under_review',
                'approved',
                'rejected',
                'suspended'
            )
        ),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =========================================
-- 3. COMPANIES
-- =========================================

CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(200) NOT NULL,
    registration_number VARCHAR(100) UNIQUE,
    description TEXT,
    phone VARCHAR(20),
    email VARCHAR(255),
    address TEXT,
    city VARCHAR(100),

    verification_status VARCHAR(30) NOT NULL DEFAULT 'pending'
        CHECK (
            verification_status IN (
                'pending',
                'under_review',
                'approved',
                'rejected',
                'suspended'
            )
        ),

    created_by_user_id UUID NOT NULL
        REFERENCES users(id) ON DELETE RESTRICT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =========================================
-- 4. COMPANY USERS
-- =========================================

CREATE TABLE company_users (
    company_id UUID NOT NULL
        REFERENCES companies(id) ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    company_role VARCHAR(30) NOT NULL
        CHECK (
            company_role IN (
                'owner',
                'admin',
                'manager',
                'staff'
            )
        ),

    membership_status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (
            membership_status IN (
                'invited',
                'active',
                'suspended'
            )
        ),

    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (company_id, user_id)
);


-- =========================================
-- 5. INDEXES
-- =========================================

CREATE INDEX idx_provider_verification_status
ON provider_profiles(verification_status);

CREATE INDEX idx_companies_verification_status
ON companies(verification_status);

CREATE INDEX idx_company_users_user_id
ON company_users(user_id);

CREATE INDEX idx_company_users_status
ON company_users(membership_status);
