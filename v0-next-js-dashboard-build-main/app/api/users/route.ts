import { NextRequest, NextResponse } from 'next/server'
import { inMemoryUsers, getAllUsers, setUser, logStoreStats } from '@/lib/persistent-store'
import { withAuth, AuthenticatedUser } from '@/lib/api-auth-middleware'

// Internal handler for GET - Fetch all users
async function getUsersHandler(request: NextRequest, user?: AuthenticatedUser) {
  try {
    // Authentication is handled by withAuth wrapper
    // user parameter contains authenticated user data

    const searchParams = request.nextUrl.searchParams
    const branch = searchParams.get('branch')
    const role = searchParams.get('role')
    const status = searchParams.get('status') || 'active'

    let sqlQuery = `
      SELECT 
        u.id,
        u.email,
        u.name,
        u.role,
        u.status,
        u.branch_id as "branchId",
        b.name as "branchName",
        u.created_at as "createdAt",
        u.updated_at as "updatedAt"
      FROM users u
      LEFT JOIN branches b ON u.branch_id = b.id
    `
    
    const params: any[] = []
    const conditions: string[] = []
    
    if (branch) {
      conditions.push(`b.name = $${params.length + 1}`)
      params.push(branch)
    }
    
    if (role) {
      conditions.push(`u.role = $${params.length + 1}`)
      params.push(role)
    }
    
    if (status) {
      conditions.push(`u.status = $${params.length + 1}`)
      params.push(status)
    }

    if (conditions.length > 0) {
      sqlQuery += ' WHERE ' + conditions.join(' AND ')
    }

    sqlQuery += ' ORDER BY u.created_at DESC'

    const { query } = await import('@/lib/db')
    const result = await query(sqlQuery, params)

    return NextResponse.json({
      success: true,
      data: result.rows,
      total: result.rowCount || 0,
    })
  } catch (error: any) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('❌ Database error in GET /api/users:', errorMessage)
    console.error('   Falling back to in-memory store')
    
    // Return users from persistent in-memory store when database is not available
    const users = getAllUsers()
    logStoreStats()

    return NextResponse.json({
      success: true,
      data: users,
      total: users.length,
      warning: "Using in-memory data - database connection failed",
      error: errorMessage
    })
  }
}

// Export GET with authentication
export async function GET(request: NextRequest) {
  return withAuth(request, getUsersHandler)
}

// Internal handler for POST - Create new user
async function createUserHandler(request: NextRequest, user?: AuthenticatedUser) {
  let email, name, password, role, branchId, bandConfig, billingConfig
  
  try {
    // Authentication is handled by withAuth wrapper
    // user parameter contains authenticated user data

    const body = await request.json()
    ;({ email, name, password, role, branchId, bandConfig, billingConfig } = body)

    if (!email || !name || !password) {
      return NextResponse.json(
        { success: false, error: 'Email, name, and password are required' },
        { status: 400 }
      )
    }

    // Dynamic import to prevent SSR issues
    const { query } = await import('@/lib/db')
    
    // Check if user already exists
    const existingUser = await query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    )

    if (existingUser.rows.length > 0) {
      return NextResponse.json(
        { success: false, error: 'User with this email already exists' },
        { status: 409 }
      )
    }

    // Hash password
    const { hash } = await import('bcrypt')
    const hashedPassword = await hash(password, 12)

    // Create user
    const result = await query(
      `
      INSERT INTO users (email, name, password_hash, role, branch_id, status)
      VALUES ($1, $2, $3, $4, $5, 'active')
      RETURNING 
        id,
        email,
        name,
        role,
        status,
        branch_id as "branchId",
        created_at as "createdAt",
        updated_at as "updatedAt"
      `,
      [email, name, hashedPassword, role || 'user', branchId || null]
    )

    const newUser = result.rows[0]

    // Handle band configuration if provided
    if (bandConfig && Array.isArray(bandConfig)) {
      for (const band of bandConfig) {
        if (band.is_selected) {
          await query(
            `INSERT INTO user_band_config (user_id, band_id, band_name, reserved_seats, price_per_seat, is_selected)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [newUser.id, band.band_id, band.band_name, band.reserved_seats, band.price_per_seat, band.is_selected]
          )
        }
      }
    }

    // Handle billing configuration if provided
    if (billingConfig) {
      await query(
        `INSERT INTO user_billing_config (user_id, individual_users, additional_branches, billing_type, total_cost)
         VALUES ($1, $2, $3, $4, $5)`,
        [newUser.id, billingConfig.individual_users || 5, billingConfig.additional_branches || 0, billingConfig.billing_type || 'monthly', billingConfig.total_cost || 0]
      )
    }

    return NextResponse.json(
      {
        success: true,
        data: newUser,
        message: 'User created successfully',
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error('❌ Database error in POST /api/users:', error?.message || 'Unknown error')
    console.error('   Error code:', error?.code)
    console.error('   Falling back to in-memory store')
    
    // Store new user in memory when database is not available
    const newUserId = `user-${Date.now()}`
    const newUser = {
      id: newUserId,
      name: name,
      email: email,
      role: role || 'user',
      status: 'active',
      branchId: branchId || null,
      branchName: branchId ? `Branch ${branchId}` : null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    // Store in persistent memory
    setUser(newUserId, newUser)
    logStoreStats()
    
    return NextResponse.json(
      {
        success: false,
        data: newUser,
        message: 'User created in memory only - NOT saved to database!',
        warning: "Database connection failed. Data will be lost on server restart!",
        error: error?.message,
        errorCode: error?.code
      },
      { status: 201 }
    )
  }
}

// Export POST with authentication
export async function POST(request: NextRequest) {
  return withAuth(request, createUserHandler)
}

// Internal handler for PUT - Update existing user
async function updateUserHandler(request: NextRequest, user?: AuthenticatedUser) {
  try {
    // Authentication is handled by withAuth wrapper
    // user parameter contains authenticated user data

    const body = await request.json()
    const { id, firstName, lastName, email, role, status, branchId, bandConfig, billingConfig, paymentData } = body

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      )
    }

    // Dynamic import to prevent SSR issues
    const { query } = await import('@/lib/db')
    
    // Check if user exists
    const existingUser = await query(
      'SELECT id FROM users WHERE id = $1',
      [id]
    )

    if (existingUser.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      )
    }

    // Update user
    const result = await query(
      `
      UPDATE users 
      SET 
        email = COALESCE($2, email),
        name = COALESCE($3, name),
        role = COALESCE($4, role),
        status = COALESCE($5, status),
        branch_id = COALESCE($6, branch_id),
        updated_at = NOW()
      WHERE id = $1
      RETURNING 
        id,
        email,
        name,
        role,
        status,
        branch_id as "branchId",
        created_at as "createdAt",
        updated_at as "updatedAt"
      `,
      [id, email, `${firstName} ${lastName}`.trim(), role, status, branchId]
    )

    const updatedUser = result.rows[0]

    // Handle band configuration if provided
    if (bandConfig && Array.isArray(bandConfig)) {
      // Clear existing band config
      await query('DELETE FROM user_band_config WHERE user_id = $1', [id])
      
      // Insert new band config
      for (const band of bandConfig) {
        if (band.is_selected) {
          await query(
            `INSERT INTO user_band_config (user_id, band_id, band_name, reserved_seats, price_per_seat, is_selected)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [id, band.band_id, band.band_name, band.reserved_seats, band.price_per_seat, band.is_selected]
          )
        }
      }
    }

    // Handle billing configuration if provided
    if (billingConfig) {
      // Clear existing billing config
      await query('DELETE FROM user_billing_config WHERE user_id = $1', [id])
      
      // Insert new billing config
      await query(
        `INSERT INTO user_billing_config (user_id, individual_users, additional_branches, billing_type, total_cost)
         VALUES ($1, $2, $3, $4, $5)`,
        [id, billingConfig.individual_users || 5, billingConfig.additional_branches || 0, billingConfig.billing_type || 'monthly', billingConfig.total_cost || 0]
      )
    }

    // Handle payment data if provided
    if (paymentData) {
      // Create payment history entry
      try {
        await query(
          `INSERT INTO payment_history (
            payment_id, user_id, branch_id, previous_status, current_status,
            status_change_reason, amount, currency, payment_method, gateway_name,
            gateway_transaction_id, gateway_response_code, gateway_response_message,
            gateway_fee, processing_time_ms, retry_count, failure_reason, error_code,
            ip_address, user_agent, device_info, location_data, created_by
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23
          )`,
          [
            paymentData.id || Date.now(), // payment_id
            id, // user_id
            branchId, // branch_id
            null, // previous_status
            'completed', // current_status
            'Payment processed successfully', // status_change_reason
            paymentData.amount || 0, // amount
            paymentData.currency || 'AED', // currency
            paymentData.method || 'stripe', // payment_method
            paymentData.gateway || 'Stripe', // gateway_name
            paymentData.transactionId || `TXN_${Date.now()}`, // gateway_transaction_id
            '200', // gateway_response_code
            'Payment processed successfully', // gateway_response_message
            paymentData.fee || 0, // gateway_fee
            paymentData.processingTime || 1000, // processing_time_ms
            0, // retry_count
            null, // failure_reason
            null, // error_code
            paymentData.ipAddress || '127.0.0.1', // ip_address
            paymentData.userAgent || 'Unknown', // user_agent
            JSON.stringify(paymentData.deviceInfo || {}), // device_info
            JSON.stringify(paymentData.locationData || {}), // location_data
            1 // created_by (system)
          ]
        )
      } catch (paymentError) {
        console.warn('Failed to create payment history entry:', paymentError)
        // Don't fail the user update if payment history fails
      }
    }

    return NextResponse.json(
      {
        success: true,
        data: updatedUser,
        message: 'User updated successfully',
      },
      { status: 200 }
    )

  } catch (error) {
    console.error('Error updating user:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update user',
        details: error instanceof Error ? error.message : 'Unknown error',
        warning: "Database connection failed. Data will be lost on server restart!",
        errorCode: error?.code
      },
      { status: 500 }
    )
  }
}

// Export PUT with authentication
export async function PUT(request: NextRequest) {
  return withAuth(request, updateUserHandler)
}
