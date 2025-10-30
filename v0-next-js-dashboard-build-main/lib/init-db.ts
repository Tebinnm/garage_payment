import { query } from './db'
import * as fs from 'fs'
import * as path from 'path'

/**
 * Initialize the database with the schema
 * Run this script with: node --loader ts-node/esm lib/init-db.ts
 * Or create a npm script in package.json
 */
export async function initializeDatabase() {
  try {
    console.log('Starting database initialization...')

    // Read the schema file
    const schemaPath = path.join(__dirname, 'db-schema.sql')
    const schema = fs.readFileSync(schemaPath, 'utf-8')

    // Split the schema into individual statements
    const statements = schema
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0)

    // Execute each statement
    for (const statement of statements) {
      try {
        await query(statement)
        console.log('✓ Executed statement')
      } catch (error) {
        console.error('Error executing statement:', error)
        throw error
      }
    }

    console.log('✓ Database initialized successfully!')
  } catch (error) {
    console.error('Failed to initialize database:', error)
    throw error
  }
}

// Run if called directly
if (require.main === module) {
  initializeDatabase()
    .then(() => {
      console.log('Database setup complete')
      process.exit(0)
    })
    .catch((error) => {
      console.error('Database setup failed:', error)
      process.exit(1)
    })
}

