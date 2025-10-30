-- Database Schema for Garage Payment Manager

-- Create branches table
CREATE TABLE IF NOT EXISTS branches (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    capacity INTEGER,
    revenue DECIMAL(10, 2) DEFAULT 0,
    active_users INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user',
    branch_id INTEGER REFERENCES branches(id),
    status VARCHAR(50) DEFAULT 'active',
    email_verified TIMESTAMP,
    image VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create NextAuth.js required tables
CREATE TABLE IF NOT EXISTS accounts (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(255) NOT NULL,
    provider VARCHAR(255) NOT NULL,
    provider_account_id VARCHAR(255) NOT NULL,
    refresh_token TEXT,
    access_token TEXT,
    expires_at INTEGER,
    token_type VARCHAR(255),
    scope VARCHAR(255),
    id_token TEXT,
    session_state VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(provider, provider_account_id)
);

CREATE TABLE IF NOT EXISTS sessions (
    id SERIAL PRIMARY KEY,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS verification_tokens (
    identifier VARCHAR(255) NOT NULL,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires TIMESTAMP NOT NULL,
    PRIMARY KEY (identifier, token)
);

-- Create band types table
CREATE TABLE IF NOT EXISTS band_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create payments table
CREATE TABLE IF NOT EXISTS payments (
    id SERIAL PRIMARY KEY,
    customer_name VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    band_type VARCHAR(100),
    band_type_id INTEGER REFERENCES band_types(id),
    branch_id INTEGER REFERENCES branches(id),
    branch_name VARCHAR(255),
    status VARCHAR(50) DEFAULT 'completed',
    payment_method VARCHAR(50),
    transaction_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create invoices table
CREATE TABLE IF NOT EXISTS invoices (
    id SERIAL PRIMARY KEY,
    invoice_number VARCHAR(100) UNIQUE NOT NULL,
    payment_id INTEGER REFERENCES payments(id),
    customer_name VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    due_date DATE,
    issued_date DATE DEFAULT CURRENT_DATE,
    branch_id INTEGER REFERENCES branches(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_payments_branch_id ON payments(branch_id);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON payments(created_at);
CREATE INDEX IF NOT EXISTS idx_users_branch_id ON users(branch_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
CREATE INDEX IF NOT EXISTS idx_branches_status ON branches(status);

-- Insert sample data for branches
INSERT INTO branches (name, location, capacity, revenue, active_users, status) VALUES
    ('Dubai Marina', 'Dubai Marina, UAE', 500, 125000, 450, 'active'),
    ('Business Bay', 'Business Bay, Dubai', 400, 98000, 380, 'active'),
    ('Downtown Dubai', 'Downtown, Dubai', 600, 142000, 520, 'active')
ON CONFLICT DO NOTHING;

-- Insert sample band types
INSERT INTO band_types (name, description, price, status) VALUES
    ('Basic', 'Basic access band', 50.00, 'active'),
    ('Premium', 'Premium access with additional features', 100.00, 'active'),
    ('VIP', 'VIP access with all features', 200.00, 'active')
ON CONFLICT DO NOTHING;

-- Insert sample payments
INSERT INTO payments (customer_name, amount, band_type, branch_id, branch_name, status, payment_method) 
SELECT 
    'Ahmed Al-Mansoori', 
    450.00, 
    'Premium', 
    b.id, 
    b.name, 
    'completed', 
    'card'
FROM branches b WHERE b.name = 'Dubai Marina' LIMIT 1
ON CONFLICT DO NOTHING;

INSERT INTO payments (customer_name, amount, band_type, branch_id, branch_name, status, payment_method) 
SELECT 
    'Sarah Johnson', 
    380.00, 
    'Basic', 
    b.id, 
    b.name, 
    'completed', 
    'cash'
FROM branches b WHERE b.name = 'Business Bay' LIMIT 1
ON CONFLICT DO NOTHING;

-- Insert sample admin user (password: admin123)
INSERT INTO users (email, name, password_hash, role, branch_id, status) VALUES
    ('admin@garage360.com', 'Admin User', '$2b$12$Iqa3cerddUDesE5dxEFAI.FPLd0rnvp3IoxgMDYC3351BlQ6MteVy', 'admin', NULL, 'active')
ON CONFLICT (email) DO NOTHING;

-- Insert demo user (password: demo123)
INSERT INTO users (email, name, password_hash, role, branch_id, status) VALUES
    ('demo@example.com', 'Demo User', '$2b$12$tQ4aJcprSZpwDXY3JKr71.O6i3atI71/bFl.KnK5X76gM2rJREGqi', 'admin', NULL, 'active')
ON CONFLICT (email) DO NOTHING;

-- Create user_band_config table to store band selections per user
CREATE TABLE IF NOT EXISTS user_band_config (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    band_id VARCHAR(50) NOT NULL,
    band_name VARCHAR(100) NOT NULL,
    reserved_seats INTEGER NOT NULL,
    price_per_seat DECIMAL(10, 2) NOT NULL,
    is_selected BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, band_id)
);

-- Create table for user billing configuration
CREATE TABLE IF NOT EXISTS user_billing_config (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    individual_users INTEGER DEFAULT 5,
    additional_branches INTEGER DEFAULT 0,
    billing_type VARCHAR(20) DEFAULT 'monthly',
    total_cost DECIMAL(10, 2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_band_config_user_id ON user_band_config(user_id);
CREATE INDEX IF NOT EXISTS idx_user_band_config_selected ON user_band_config(is_selected);
CREATE INDEX IF NOT EXISTS idx_user_billing_config_user_id ON user_billing_config(user_id);

-- Insert default configuration for existing users (Band 1 and Band 3 selected by default)
INSERT INTO user_band_config (user_id, band_id, band_name, reserved_seats, price_per_seat, is_selected)
SELECT 
    u.id as user_id,
    'band1' as band_id,
    'Band 1' as band_name,
    5 as reserved_seats,
    100.00 as price_per_seat,
    true as is_selected
FROM users u
ON CONFLICT (user_id, band_id) DO NOTHING;

INSERT INTO user_band_config (user_id, band_id, band_name, reserved_seats, price_per_seat, is_selected)
SELECT 
    u.id as user_id,
    'band3' as band_id,
    'Band 3' as band_name,
    15 as reserved_seats,
    90.00 as price_per_seat,
    true as is_selected
FROM users u
ON CONFLICT (user_id, band_id) DO NOTHING;

-- Insert default billing configuration for existing users
INSERT INTO user_billing_config (user_id, individual_users, additional_branches, billing_type, total_cost)
SELECT 
    u.id as user_id,
    5 as individual_users,
    0 as additional_branches,
    'monthly' as billing_type,
    0.00 as total_cost
FROM users u
ON CONFLICT (user_id) DO NOTHING;

