-- Create branch_band_config table to store band selections per branch
-- This table persists which bands are selected for each branch

CREATE TABLE IF NOT EXISTS branch_band_config (
    id SERIAL PRIMARY KEY,
    branch_id INTEGER NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
    band_id INTEGER NOT NULL,
    band_name VARCHAR(100) NOT NULL,
    seats INTEGER NOT NULL,
    cost_per_seat DECIMAL(10, 2) NOT NULL,
    is_selected BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(branch_id, band_id)
);

-- Create table for additional users configuration per branch
CREATE TABLE IF NOT EXISTS branch_additional_users (
    id SERIAL PRIMARY KEY,
    branch_id INTEGER NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
    additional_users_count INTEGER DEFAULT 0,
    cost_per_user DECIMAL(10, 2) DEFAULT 45.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(branch_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_branch_band_config_branch_id ON branch_band_config(branch_id);
CREATE INDEX IF NOT EXISTS idx_branch_band_config_selected ON branch_band_config(is_selected);
CREATE INDEX IF NOT EXISTS idx_branch_additional_users_branch_id ON branch_additional_users(branch_id);

-- Insert default configuration for existing branches (Band 1 and Band 3 selected by default)
INSERT INTO branch_band_config (branch_id, band_id, band_name, seats, cost_per_seat, is_selected)
SELECT 
    b.id as branch_id,
    1 as band_id,
    'Band 1' as band_name,
    100 as seats,
    100.00 as cost_per_seat,
    true as is_selected
FROM branches b
ON CONFLICT (branch_id, band_id) DO NOTHING;

INSERT INTO branch_band_config (branch_id, band_id, band_name, seats, cost_per_seat, is_selected)
SELECT 
    b.id as branch_id,
    3 as band_id,
    'Band 3' as band_name,
    15 as seats,
    90.00 as cost_per_seat,
    true as is_selected
FROM branches b
ON CONFLICT (branch_id, band_id) DO NOTHING;

-- Insert default additional users count for existing branches
INSERT INTO branch_additional_users (branch_id, additional_users_count, cost_per_user)
SELECT 
    id as branch_id,
    5 as additional_users_count,
    45.00 as cost_per_user
FROM branches
ON CONFLICT (branch_id) DO NOTHING;

