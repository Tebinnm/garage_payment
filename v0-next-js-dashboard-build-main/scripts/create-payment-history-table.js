/**
 * Create Payment History Table
 * Uses correct PostgreSQL connection from .env.local
 */

require('dotenv').config({ path: '.env.local' });
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  host: process.env.POSTGRES_HOST || 'localhost',
  port: parseInt(process.env.POSTGRES_PORT || '5432'),
  database: process.env.POSTGRES_DATABASE || 'garage_payment_db',
  user: process.env.POSTGRES_USER || 'postgres',
  password: process.env.POSTGRES_PASSWORD || 'your_password',
});

async function createPaymentHistoryTable() {
  const client = await pool.connect();
  
  try {
    console.log('\n🔧 Creating Payment History Tables...\n');
    
    // Read the SQL file
    const sqlFile = path.join(__dirname, '..', 'lib', 'payment-history-schema.sql');
    const sql = fs.readFileSync(sqlFile, 'utf8');
    
    // Execute the SQL
    await client.query(sql);
    
    console.log('✅ Payment history tables created successfully!\n');
    
    // Verify
    const checkResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('payment_history', 'payment_audit_log', 'payment_notifications')
      ORDER BY table_name
    `);
    
    console.log('📋 Tables created:');
    checkResult.rows.forEach(row => {
      console.log(`   ✅ ${row.table_name}`);
    });
    
    console.log('\n🎉 Setup complete!\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

createPaymentHistoryTable()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Failed:', error);
    process.exit(1);
  });

