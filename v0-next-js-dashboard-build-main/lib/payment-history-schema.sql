-- Payment History Schema for Garage Payment Manager
-- This table tracks all payment status changes, gateway responses, and audit trails

-- Create payment_history table for comprehensive payment tracking
CREATE TABLE IF NOT EXISTS payment_history (
    id SERIAL PRIMARY KEY,
    payment_id INTEGER NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    branch_id INTEGER REFERENCES branches(id) ON DELETE SET NULL,
    
    -- Status tracking
    previous_status VARCHAR(50),
    current_status VARCHAR(50) NOT NULL,
    status_change_reason TEXT,
    
    -- Payment details
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'AED',
    payment_method VARCHAR(50) NOT NULL,
    
    -- Gateway information
    gateway_name VARCHAR(100),
    gateway_transaction_id VARCHAR(255),
    gateway_response_code VARCHAR(50),
    gateway_response_message TEXT,
    gateway_fee DECIMAL(10, 2) DEFAULT 0,
    
    -- Processing details
    processing_time_ms INTEGER,
    retry_count INTEGER DEFAULT 0,
    failure_reason TEXT,
    error_code VARCHAR(50),
    
    -- Additional metadata
    ip_address INET,
    user_agent TEXT,
    device_info JSONB,
    location_data JSONB,
    
    -- Audit fields
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create payment_audit_log table for detailed audit trails
CREATE TABLE IF NOT EXISTS payment_audit_log (
    id SERIAL PRIMARY KEY,
    payment_id INTEGER NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    action VARCHAR(100) NOT NULL, -- 'created', 'updated', 'cancelled', 'refunded', 'disputed'
    performed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    old_values JSONB,
    new_values JSONB,
    reason TEXT,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create payment_notifications table for tracking notifications
CREATE TABLE IF NOT EXISTS payment_notifications (
    id SERIAL PRIMARY KEY,
    payment_id INTEGER NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    notification_type VARCHAR(50) NOT NULL, -- 'email', 'sms', 'push', 'webhook'
    recipient VARCHAR(255) NOT NULL,
    subject VARCHAR(255),
    message TEXT,
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'sent', 'delivered', 'failed'
    sent_at TIMESTAMP,
    delivery_status TEXT,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for optimal performance
CREATE INDEX IF NOT EXISTS idx_payment_history_payment_id ON payment_history(payment_id);
CREATE INDEX IF NOT EXISTS idx_payment_history_user_id ON payment_history(user_id);
CREATE INDEX IF NOT EXISTS idx_payment_history_branch_id ON payment_history(branch_id);
CREATE INDEX IF NOT EXISTS idx_payment_history_status ON payment_history(current_status);
CREATE INDEX IF NOT EXISTS idx_payment_history_created_at ON payment_history(created_at);
CREATE INDEX IF NOT EXISTS idx_payment_history_gateway_txn_id ON payment_history(gateway_transaction_id);

CREATE INDEX IF NOT EXISTS idx_payment_audit_log_payment_id ON payment_audit_log(payment_id);
CREATE INDEX IF NOT EXISTS idx_payment_audit_log_action ON payment_audit_log(action);
CREATE INDEX IF NOT EXISTS idx_payment_audit_log_created_at ON payment_audit_log(created_at);

CREATE INDEX IF NOT EXISTS idx_payment_notifications_payment_id ON payment_notifications(payment_id);
CREATE INDEX IF NOT EXISTS idx_payment_notifications_type ON payment_notifications(notification_type);
CREATE INDEX IF NOT EXISTS idx_payment_notifications_status ON payment_notifications(status);

-- Create function to automatically update payment_history when payment status changes
CREATE OR REPLACE FUNCTION update_payment_history()
RETURNS TRIGGER AS $$
BEGIN
    -- Insert into payment_history when status changes
    IF OLD.status IS DISTINCT FROM NEW.status THEN
        INSERT INTO payment_history (
            payment_id,
            user_id,
            branch_id,
            previous_status,
            current_status,
            status_change_reason,
            amount,
            currency,
            payment_method,
            gateway_name,
            gateway_transaction_id,
            created_at
        ) VALUES (
            NEW.id,
            NEW.branch_id, -- Assuming branch_id exists in payments table
            NEW.branch_id,
            OLD.status,
            NEW.status,
            'Status updated via system',
            NEW.amount,
            'AED',
            NEW.payment_method,
            'System',
            NEW.transaction_id,
            CURRENT_TIMESTAMP
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically track payment status changes
DROP TRIGGER IF EXISTS trigger_update_payment_history ON payments;
CREATE TRIGGER trigger_update_payment_history
    AFTER UPDATE ON payments
    FOR EACH ROW
    EXECUTE FUNCTION update_payment_history();

-- Insert sample payment history data for existing payments
INSERT INTO payment_history (
    payment_id,
    user_id,
    branch_id,
    previous_status,
    current_status,
    status_change_reason,
    amount,
    currency,
    payment_method,
    gateway_name,
    gateway_transaction_id,
    processing_time_ms,
    created_at
)
SELECT 
    p.id as payment_id,
    NULL as user_id,
    p.branch_id,
    'pending' as previous_status,
    p.status as current_status,
    'Initial payment creation' as status_change_reason,
    p.amount,
    'AED' as currency,
    p.payment_method,
    'Sample Gateway' as gateway_name,
    p.transaction_id as gateway_transaction_id,
    1500 as processing_time_ms,
    p.created_at
FROM payments p
WHERE NOT EXISTS (
    SELECT 1 FROM payment_history ph 
    WHERE ph.payment_id = p.id
);

-- Create view for comprehensive payment tracking
CREATE OR REPLACE VIEW payment_tracking_view AS
SELECT 
    p.id as payment_id,
    p.customer_name,
    p.amount,
    p.status as current_status,
    p.payment_method,
    p.transaction_id,
    p.created_at as payment_created_at,
    b.name as branch_name,
    b.location as branch_location,
    
    -- Latest status change
    ph.current_status as latest_status,
    ph.status_change_reason,
    ph.gateway_response_message,
    ph.processing_time_ms,
    ph.retry_count,
    ph.failure_reason,
    ph.created_at as status_updated_at,
    
    -- Payment history count
    (SELECT COUNT(*) FROM payment_history ph2 WHERE ph2.payment_id = p.id) as status_changes_count,
    
    -- Audit log count
    (SELECT COUNT(*) FROM payment_audit_log pal WHERE pal.payment_id = p.id) as audit_entries_count,
    
    -- Notification count
    (SELECT COUNT(*) FROM payment_notifications pn WHERE pn.payment_id = p.id) as notifications_count
    
FROM payments p
LEFT JOIN branches b ON p.branch_id = b.id
LEFT JOIN LATERAL (
    SELECT *
    FROM payment_history ph
    WHERE ph.payment_id = p.id
    ORDER BY ph.created_at DESC
    LIMIT 1
) ph ON true;

-- Create function to get payment history summary
CREATE OR REPLACE FUNCTION get_payment_history_summary(payment_id_param INTEGER)
RETURNS TABLE (
    total_status_changes INTEGER,
    first_status VARCHAR(50),
    current_status VARCHAR(50),
    total_processing_time_ms INTEGER,
    total_retries INTEGER,
    gateway_responses_count INTEGER,
    last_updated TIMESTAMP
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*)::INTEGER as total_status_changes,
        (SELECT ph2.current_status FROM payment_history ph2 WHERE ph2.payment_id = payment_id_param ORDER BY ph2.created_at ASC LIMIT 1) as first_status,
        (SELECT ph3.current_status FROM payment_history ph3 WHERE ph3.payment_id = payment_id_param ORDER BY ph3.created_at DESC LIMIT 1) as current_status,
        COALESCE(SUM(ph.processing_time_ms), 0)::INTEGER as total_processing_time_ms,
        COALESCE(MAX(ph.retry_count), 0)::INTEGER as total_retries,
        COUNT(CASE WHEN ph.gateway_response_code IS NOT NULL THEN 1 END)::INTEGER as gateway_responses_count,
        MAX(ph.created_at) as last_updated
    FROM payment_history ph
    WHERE ph.payment_id = payment_id_param;
END;
$$ LANGUAGE plpgsql;
