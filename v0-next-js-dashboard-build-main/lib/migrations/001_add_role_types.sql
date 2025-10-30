-- Migration: Add role types and update users table for admin/client roles
-- This maintains backward compatibility with existing 'admin' and 'user' roles

-- Update role column to support admin and client roles
-- Existing 'user' role will be mapped to 'client' role
-- Existing 'admin' role will remain as 'admin'

-- Add CHECK constraint for roles (if it doesn't exist)
DO $$ 
BEGIN
    -- Drop existing constraint if it exists
    ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
    
    -- Add new constraint with admin and client roles
    ALTER TABLE users ADD CONSTRAINT users_role_check 
        CHECK (role IN ('admin', 'client', 'user'));
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- Create index on role for faster queries
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Optional: Migrate existing 'user' roles to 'client' (uncomment if needed)
-- UPDATE users SET role = 'client' WHERE role = 'user';

-- Insert sample users for testing
INSERT INTO users (email, name, password_hash, role, branch_id, status) VALUES
    ('admin@garage360.com', 'Admin User', '$2b$12$Iqa3cerddUDesE5dxEFAI.FPLd0rnvp3IoxgMDYC3351BlQ6MteVy', 'admin', NULL, 'active'),
    ('client@garage360.com', 'Client User', '$2b$12$tQ4aJcprSZpwDXY3JKr71.O6i3atI71/bFl.KnK5X76gM2rJREGqi', 'client', NULL, 'active')
ON CONFLICT (email) DO UPDATE SET 
    role = EXCLUDED.role,
    updated_at = CURRENT_TIMESTAMP;

-- Update demo user to have appropriate role
UPDATE users SET role = 'admin' WHERE email = 'demo@example.com';

COMMENT ON COLUMN users.role IS 'User role: admin (full access) or client (limited access)';

