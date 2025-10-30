import { Pool, PoolClient, QueryResult } from 'pg'

// Create a singleton pool instance
let pool: Pool | null = null
let connectionTested = false

export function getPool(): Pool {
  if (!pool) {
    // Support both DATABASE_URL and individual environment variables
    const config = process.env.DATABASE_URL ? {
      connectionString: process.env.DATABASE_URL,
    } : {
      host: process.env.POSTGRES_HOST || 'localhost',
      port: parseInt(process.env.POSTGRES_PORT || '5432'),
      database: process.env.POSTGRES_DATABASE || 'garage_payment_manager',
      user: process.env.POSTGRES_USER || 'postgres',
      password: process.env.POSTGRES_PASSWORD || 'password',
    }

    console.log('🔌 Initializing PostgreSQL connection pool...')
    console.log(`📍 Connecting to: ${config.host || 'via connection string'}:${config.port || 'N/A'}`)
    console.log(`📦 Database: ${config.database || 'N/A'}`)
    console.log(`👤 User: ${config.user || 'N/A'}`)

    pool = new Pool({
      ...config,
      max: 20, // Maximum number of clients in the pool
      idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
      connectionTimeoutMillis: 5000, // Increased timeout to 5 seconds
    })

    pool.on('error', (err) => {
      console.error('❌ Unexpected error on idle database client:', err)
      connectionTested = false
    })

    pool.on('connect', () => {
      if (!connectionTested) {
        console.log('✅ PostgreSQL connection pool established successfully!')
        connectionTested = true
      }
    })
  }

  return pool
}

// Test database connection with detailed error reporting
export async function testConnection(): Promise<boolean> {
  try {
    const pool = getPool()
    const startTime = Date.now()
    
    const result = await pool.query('SELECT NOW() as current_time, version() as version')
    const latency = Date.now() - startTime
    
    console.log('✅ Database connection test successful!')
    console.log(`   Time: ${result.rows[0].current_time}`)
    console.log(`   Version: ${result.rows[0].version.split('\n')[0]}`)
    console.log(`   Latency: ${latency}ms`)
    
    return true
  } catch (error: any) {
    console.error('❌ Database connection test failed!')
    console.error(`   Error: ${error.message}`)
    console.error(`   Code: ${error.code || 'N/A'}`)
    
    if (error.code === 'ECONNREFUSED') {
      console.error('   💡 PostgreSQL server is not accessible')
    } else if (error.code === '3D000') {
      console.error('   💡 Database does not exist')
    } else if (error.code === '28P01') {
      console.error('   💡 Authentication failed - check credentials')
    } else if (error.code === 'ENOTFOUND') {
      console.error('   💡 Database host not found')
    } else if (error.code === 'ETIMEDOUT') {
      console.error('   💡 Connection timeout - check network and firewall')
    }
    
    return false
  }
}

// Production-ready database health check
export async function checkDatabaseHealth(): Promise<{
  status: 'healthy' | 'unhealthy'
  latency: number
  error?: string
  details?: any
}> {
  const startTime = Date.now()
  
  try {
    const pool = getPool()
    const client = await pool.connect()
    
    try {
      // Test basic connectivity
      await client.query('SELECT 1')
      
      // Test database-specific queries
      const result = await client.query(`
        SELECT 
          NOW() as current_time,
          version() as version,
          current_database() as database_name,
          current_user as current_user,
          inet_server_addr() as server_ip,
          inet_server_port() as server_port
      `)
      
      const latency = Date.now() - startTime
      
      return {
        status: 'healthy',
        latency,
        details: {
          database: result.rows[0].database_name,
          user: result.rows[0].current_user,
          server: result.rows[0].server_ip,
          port: result.rows[0].server_port,
          version: result.rows[0].version.split('\n')[0],
          timestamp: result.rows[0].current_time
        }
      }
    } finally {
      client.release()
    }
  } catch (error: any) {
    return {
      status: 'unhealthy',
      latency: Date.now() - startTime,
      error: error.message,
      details: {
        code: error.code,
        hint: error.hint
      }
    }
  }
}

// Helper function to execute queries
export async function query(text: string, params?: any[]): Promise<QueryResult> {
  const pool = getPool()
  const start = Date.now()
  try {
    const res = await pool.query(text, params)
    const duration = Date.now() - start
    
    // Only log slow queries to reduce noise
    if (duration > 1000) {
      console.log(`⚠️  Slow query (${duration}ms):`, text.substring(0, 100))
    }
    
    return res
  } catch (error: any) {
    console.error('❌ Database query error:')
    console.error(`   Query: ${text.substring(0, 200)}`)
    console.error(`   Error: ${error.message}`)
    console.error(`   Code: ${error.code || 'N/A'}`)
    throw error
  }
}

// Helper function to get a client from the pool for transactions
export async function getClient(): Promise<PoolClient> {
  const pool = getPool()
  return pool.connect()
}

// Close the pool (useful for graceful shutdown)
export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end()
    pool = null
  }
}

