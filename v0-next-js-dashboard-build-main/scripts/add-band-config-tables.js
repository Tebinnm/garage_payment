/**
 * Script to add band configuration tables to the database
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

async function addBandConfigTables() {
  console.log('\n🔨 Adding band configuration tables...\n')

  let client
  try {
    client = await pool.connect()
    console.log('✅ Connected to database\n')

    // Read SQL file
    const sqlPath = path.join(__dirname, '..', 'lib', 'add-band-config-table.sql')
    const sql = fs.readFileSync(sqlPath, 'utf8')

    console.log('📝 Executing SQL script...')
    await client.query(sql)
    
    console.log('✅ Band configuration tables created successfully!\n')

    // Verify tables were created
    const tablesCheck = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('branch_band_config', 'branch_additional_users')
      ORDER BY table_name
    `)

    console.log('📊 Verification:')
    if (tablesCheck.rows.length === 2) {
      console.log('   ✅ branch_band_config table created')
      console.log('   ✅ branch_additional_users table created\n')
    } else {
      console.log('   ⚠️  Some tables may not have been created\n')
    }

    // Check how many band configs were created
    const configCount = await client.query('SELECT COUNT(*) FROM branch_band_config')
    const additionalCount = await client.query('SELECT COUNT(*) FROM branch_additional_users')
    
    console.log(`📋 Initial data:`)
    console.log(`   - ${configCount.rows[0].count} band configurations created`)
    console.log(`   - ${additionalCount.rows[0].count} additional user configs created\n`)

    console.log('🎉 Band configuration persistence is now enabled!')
    console.log('   ✅ Band selections will be saved to database')
    console.log('   ✅ Configurations persist across server restarts\n')

  } catch (error) {
    console.error('\n❌ Error creating tables:')
    console.error(`   Error: ${error.message}\n`)
    
    if (error.message.includes('already exists')) {
      console.log('💡 Tables may already exist. This is okay!\n')
      process.exit(0)
    }
    
    process.exit(1)
  } finally {
    if (client) client.release()
    await pool.end()
  }
}

addBandConfigTables()

