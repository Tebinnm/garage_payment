-- Create user_band_config table to store band selections per user
-- This table persists which bands are selected for each user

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
