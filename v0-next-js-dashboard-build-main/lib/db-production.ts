import { Pool } from 'pg'

// Production-ready database configuration
const createProductionPool = () => {
  const config = {
    connectionString: process.env.DATABASE_URL,
    // Production-ready connection pool settings
    max: parseInt(process.env.DB_POOL_MAX || '20'), // Maximum number of clients in the pool
    min: parseInt(process.env.DB_POOL_MIN || '2'),  // Minimum number of clients in the pool
    idleTimeoutMillis: parseInt(process.env.DB_IDLE_TIMEOUT || '30000'), // Close idle clients after 30 seconds
    connectionTimeoutMillis: parseInt(process.env.DB_CONNECTION_TIMEOUT || '2000'), // Return an error after 2 seconds if connection could not be established
    maxUses: parseInt(process.env.DB_MAX_USES || '7500'), // Close (and replace) a connection after it has been used this many times
    // SSL configuration for production
    ssl: process.env.NODE_ENV === 'production' ? {
      rejectUnauthorized: false
    } : false,
    // Application name for monitoring
    application_name: 'garage-payment-manager',
    // Statement timeout (30 seconds)
    statement_timeout: 30000,
    // Query timeout (60 seconds)
    query_timeout: 60000,
    // Keep-alive settings
    keepAlive: true,
    keepAliveInitialDelayMillis: 10000,
  }

  const pool = new Pool(config)

  // Production-ready error handling
  pool.on('error', (err) => {
    console.error('Unexpected error on idle client', err)
    // In production, you might want to send this to a monitoring service
  })

  pool.on('connect', (client) => {
    console.log('New database client connected')
  })

  pool.on('remove', (client) => {
    console.log('Database client removed from pool')
  })

  return pool
}

// Production-ready query function with retry logic
export async function queryWithRetry(
  text: string, 
  params?: any[], 
  retries: number = 3
): Promise<any> {
  const pool = createProductionPool()
  
  for (let attempt = 1; attempt <= retries; attempt++) {
    const client = await pool.connect()
    
    try {
      const startTime = Date.now()
      const result = await client.query(text, params)
      const duration = Date.now() - startTime
      
      // Log slow queries in production
      if (duration > 1000) {
        console.warn(`Slow query detected (${duration}ms):`, text.substring(0, 100))
      }
      
      return result
    } catch (error) {
      console.error(`Database query attempt ${attempt} failed:`, error)
      
      if (attempt === retries) {
        throw error
      }
      
      // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000))
    } finally {
      client.release()
    }
  }
}

// Production-ready transaction function
export async function withTransaction<T>(
  callback: (client: any) => Promise<T>
): Promise<T> {
  const pool = createProductionPool()
  const client = await pool.connect()
  
  try {
    await client.query('BEGIN')
    const result = await callback(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

// Health check function
export async function checkDatabaseHealth(): Promise<{
  status: 'healthy' | 'unhealthy'
  latency: number
  error?: string
}> {
  const startTime = Date.now()
  
  try {
    const pool = createProductionPool()
    const client = await pool.connect()
    
    try {
      await client.query('SELECT 1')
      const latency = Date.now() - startTime
      
      return {
        status: 'healthy',
        latency
      }
    } finally {
      client.release()
    }
  } catch (error) {
    return {
      status: 'unhealthy',
      latency: Date.now() - startTime,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

// Graceful shutdown
export async function closeDatabaseConnections(): Promise<void> {
  const pool = createProductionPool()
  await pool.end()
  console.log('Database connections closed')
}

export default createProductionPool
