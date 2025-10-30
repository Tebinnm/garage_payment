/**
 * Database Initialization Script
 * Creates all necessary tables for the Garage Payment Manager
 */

require('dotenv').config({ path: '.env.local' })
const { Pool } = require('pg')
const fs = require('fs')
const path = require('path')

const pool = new Pool({
  host: process.env.POSTGRES_HOST,
  port: parseInt(process.env.POSTGRES_PORT || '5432'),
  database: process.env.POSTGRES_DATABASE,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
})

async function initializeDatabase() {
  console.log('\n🚀 Initializing Garage360 Database...\n')
  console.log(`📍 Host: ${process.env.POSTGRES_HOST}`)
  console.log(`📦 Database: ${process.env.POSTGRES_DATABASE}`)
  console.log(`👤 User: ${process.env.POSTGRES_USER}\n`)

  let client
  try {
    client = await pool.connect()
    console.log('✅ Connected to database\n')

    // Read SQL schema file
    const schemaPath = path.join(__dirname, '..', 'lib', 'db-schema.sql')
    console.log('📄 Reading schema file:', schemaPath)
    
    const schema = fs.readFileSync(schemaPath, 'utf8')
    console.log('✅ Schema file loaded\n')

    // Execute schema
    console.log('🔨 Creating tables...')
    await client.query(schema)
    console.log('✅ All tables created successfully!\n')

    // Verify tables
    console.log('🔍 Verifying created tables...')
    const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `)

    console.log('\n📊 Created tables:')
    tablesResult.rows.forEach((row, index) => {
      console.log(`   ${index + 1}. ${row.table_name}`)
    })

    // Check data
    console.log('\n📈 Checking initial data...')
    
    const branchCount = await client.query('SELECT COUNT(*) FROM branches')
    console.log(`   ✅ Branches: ${branchCount.rows[0].count} records`)
    
    const userCount = await client.query('SELECT COUNT(*) FROM users')
    console.log(`   ✅ Users: ${userCount.rows[0].count} records`)
    
    const bandTypeCount = await client.query('SELECT COUNT(*) FROM band_types')
    console.log(`   ✅ Band Types: ${bandTypeCount.rows[0].count} records`)

    // Show sample users
    const users = await client.query('SELECT id, email, name, role FROM users')
    if (users.rows.length > 0) {
      console.log('\n👥 Sample user accounts:')
      users.rows.forEach(user => {
        console.log(`   - ${user.email} (${user.name}) - Role: ${user.role}`)
        if (user.email === 'admin@garage360.com') {
          console.log('     Password: admin123')
        } else if (user.email === 'demo@example.com') {
          console.log('     Password: demo123')
        }
      })
    }

    console.log('\n✅ Database initialization completed successfully!')
    console.log('\n🎉 Your database is now ready to use!')
    console.log('\n💡 Next steps:')
    console.log('   1. Restart your Next.js development server')
    console.log('   2. The app will now save data to PostgreSQL')
    console.log('   3. All changes will persist across server restarts\n')

  } catch (error) {
    console.error('\n❌ Error initializing database:')
    console.error('-----------------------------------')
    console.error(`Error: ${error.message}`)
    
    if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 Connection refused. Make sure:')
      console.error('   - PostgreSQL is running')
      console.error('   - Host and port are correct')
      console.error('   - Firewall allows the connection')
    } else if (error.code === '28P01') {
      console.error('\n💡 Authentication failed. Check:')
      console.error('   - Username is correct')
      console.error('   - Password is correct')
    } else if (error.code === '3D000') {
      console.error('\n💡 Database does not exist!')
      console.error('   - Create the database first in DBeaver')
      console.error('   - Or run: CREATE DATABASE garage360_db;')
    }
    
    console.error('')
    process.exit(1)
  } finally {
    if (client) client.release()
    await pool.end()
  }
}

initializeDatabase()

