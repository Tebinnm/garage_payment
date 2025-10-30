const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: '.env.local' });

async function runMigration() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    console.log('🔄 Running role migration...');
    
    const migrationPath = path.join(__dirname, '..', 'lib', 'migrations', '001_add_role_types.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    await pool.query(migrationSQL);
    
    console.log('✅ Role migration completed successfully!');
    console.log('\n📝 Sample users:');
    console.log('  Admin: admin@garage360.com / admin123');
    console.log('  Client: client@garage360.com / demo123');
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runMigration();

