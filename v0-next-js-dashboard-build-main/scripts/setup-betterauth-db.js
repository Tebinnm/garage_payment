const { Pool } = require('pg');
require('dotenv').config();

async function setupBetterAuthTables() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  });

  try {
    console.log('🔄 Setting up BetterAuth database tables...');

    // Create users table for BetterAuth
    await pool.query(`
      CREATE TABLE IF NOT EXISTS "user" (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        email_verified BOOLEAN NOT NULL DEFAULT false,
        image TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        role TEXT DEFAULT 'user',
        branch_id INTEGER,
        status TEXT DEFAULT 'active'
      );
    `);
    console.log('✅ Created/verified user table');

    // Create sessions table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS "session" (
        id TEXT PRIMARY KEY,
        expires_at TIMESTAMP NOT NULL,
        token TEXT UNIQUE NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        ip_address TEXT,
        user_agent TEXT,
        user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE
      );
    `);
    console.log('✅ Created/verified session table');

    // Create accounts table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS "account" (
        id TEXT PRIMARY KEY,
        account_id TEXT NOT NULL,
        provider_id TEXT NOT NULL,
        user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
        access_token TEXT,
        refresh_token TEXT,
        id_token TEXT,
        access_token_expires_at TIMESTAMP,
        refresh_token_expires_at TIMESTAMP,
        scope TEXT,
        password TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);
    console.log('✅ Created/verified account table');

    // Create verification table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS "verification" (
        id TEXT PRIMARY KEY,
        identifier TEXT NOT NULL,
        value TEXT NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP,
        updated_at TIMESTAMP
      );
    `);
    console.log('✅ Created/verified verification table');

    // Create indexes for better performance
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_user_email ON "user"(email);
      CREATE INDEX IF NOT EXISTS idx_session_user_id ON "session"(user_id);
      CREATE INDEX IF NOT EXISTS idx_session_token ON "session"(token);
      CREATE INDEX IF NOT EXISTS idx_account_user_id ON "account"(user_id);
      CREATE INDEX IF NOT EXISTS idx_verification_identifier ON "verification"(identifier);
    `);
    console.log('✅ Created/verified indexes');

    // Create demo users
    console.log('🔄 Creating demo users...');
    
    // Check if demo users already exist
    const checkDemo = await pool.query(`SELECT id FROM "user" WHERE email = 'demo@example.com'`);
    
    if (checkDemo.rows.length === 0) {
      // Hash the password using bcrypt (simplified for demo - in production use proper hashing)
      const bcrypt = require('bcrypt');
      const demoPasswordHash = await bcrypt.hash('demo123', 10);
      const adminPasswordHash = await bcrypt.hash('admin123', 10);
      const testPasswordHash = await bcrypt.hash('test123', 10);

      // Insert demo users
      await pool.query(`
        INSERT INTO "user" (id, name, email, email_verified, role, status)
        VALUES 
          ('demo-user-1', 'Demo User', 'demo@example.com', true, 'admin', 'active'),
          ('admin-user-1', 'Admin User', 'admin@garage360.com', true, 'admin', 'active'),
          ('test-user-1', 'Test User', 'test@example.com', true, 'user', 'active')
        ON CONFLICT (email) DO NOTHING;
      `);

      // Insert account records with passwords
      await pool.query(`
        INSERT INTO "account" (id, account_id, provider_id, user_id, password)
        VALUES 
          ('demo-account-1', 'demo@example.com', 'credential', 'demo-user-1', $1),
          ('admin-account-1', 'admin@garage360.com', 'credential', 'admin-user-1', $2),
          ('test-account-1', 'test@example.com', 'credential', 'test-user-1', $3)
        ON CONFLICT DO NOTHING;
      `, [demoPasswordHash, adminPasswordHash, testPasswordHash]);

      console.log('✅ Created demo users');
      console.log('   - demo@example.com / demo123 (admin)');
      console.log('   - admin@garage360.com / admin123 (admin)');
      console.log('   - test@example.com / test123 (user)');
    } else {
      console.log('ℹ️  Demo users already exist');
    }

    console.log('\n✅ BetterAuth database setup completed successfully!');
  } catch (error) {
    console.error('❌ Error setting up BetterAuth database:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

// Run the setup
if (require.main === module) {
  setupBetterAuthTables()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

module.exports = { setupBetterAuthTables };

