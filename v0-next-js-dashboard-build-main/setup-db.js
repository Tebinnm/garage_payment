// Database Setup Script for Node.js
// This creates tables in your existing PostgreSQL database

const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

console.log('🚀 Garage Payment Manager - Database Setup\n');
console.log('==========================================\n');

// Your database configuration
const pool = new Pool({
  host: '10.199.100.34',
  port: 5432,
  database: 'garage360_db',
  user: 'user_garage360',
  password: 'lmdi@123',
});

async function setupDatabase() {
  try {
    // Test connection
    console.log('🔧 Testing database connection...');
    const client = await pool.connect();
    console.log('✅ Connected to PostgreSQL successfully!\n');
    
    // Read schema file
    console.log('📋 Reading schema file...');
    const schemaPath = path.join(__dirname, 'lib', 'db-schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    console.log('✅ Schema file loaded\n');
    
    // Execute schema
    console.log('🗄️  Creating tables...');
    await client.query(schema);
    console.log('✅ Tables created successfully!\n');
    
    // Verify tables
    console.log('🔍 Verifying setup...');
    const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);
    
    console.log(`✅ Found ${tablesResult.rows.length} tables:`);
    tablesResult.rows.forEach(row => {
      console.log(`   - ${row.table_name}`);
    });
    console.log('');
    
    // Check data
    const usersResult = await client.query('SELECT COUNT(*) as count FROM users');
    const branchesResult = await client.query('SELECT COUNT(*) as count FROM branches');
    const paymentsResult = await client.query('SELECT COUNT(*) as count FROM payments');
    
    console.log('📊 Data Summary:');
    console.log(`   - Users: ${usersResult.rows[0].count}`);
    console.log(`   - Branches: ${branchesResult.rows[0].count}`);
    console.log(`   - Payments: ${paymentsResult.rows[0].count}`);
    console.log('');
    
    client.release();
    
    // Create .env file
    console.log('📝 Creating .env file...');
    const envContent = `# Database Connection (Your Existing PostgreSQL)
DATABASE_URL=postgresql://user_garage360:lmdi@123@10.199.100.34:5432/garage360_db

POSTGRES_HOST=10.199.100.34
POSTGRES_PORT=5432
POSTGRES_DATABASE=garage360_db
POSTGRES_USER=user_garage360
POSTGRES_PASSWORD=lmdi@123

# NextAuth.js
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=super-secret-key-change-this-in-production-${Math.random().toString(36).substring(2)}

# Note: Generate a secure secret for production with:
# openssl rand -base64 32
`;
    
    fs.writeFileSync(path.join(__dirname, '.env'), envContent, 'utf8');
    console.log('✅ .env file created!\n');
    
    console.log('==========================================');
    console.log('🎉 Database Setup Complete!');
    console.log('==========================================\n');
    console.log('Next steps:');
    console.log('1. Start your app: npm run dev');
    console.log('2. Login with: demo@example.com / demo123');
    console.log('3. Add/Edit users - they will save to database!');
    console.log('');
    console.log('Your data is now stored permanently in PostgreSQL! 🎊\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\nTroubleshooting:');
    console.log('- Check if database server is running');
    console.log('- Verify credentials are correct');
    console.log('- Check network connection to 10.199.100.34');
    console.log('- Ensure database garage360_db exists');
    process.exit(1);
  } finally {
    await pool.end();
  }
}

setupDatabase();

