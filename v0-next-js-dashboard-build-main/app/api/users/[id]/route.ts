import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { withAuth, AuthenticatedUser, requireAuth } from '@/lib/api-auth-middleware'
import { getUserById, setUser, deleteUser as deleteUserFromStore, logStoreStats, inMemoryUsers } from '@/lib/persistent-store'

// GET - Fetch specific user
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check authentication using fallback auth
    const authResult = await requireAuth(request, { requiredRole: "any" })
    
    if (authResult instanceof NextResponse) {
      return authResult // Return error response
    }
    
    const user = authResult.user

    // Await params for Next.js 15
    const resolvedParams = await params

    // Check in-memory store first
    if (inMemoryUsers.has(resolvedParams.id)) {
      logStoreStats()
      return NextResponse.json({
        success: true,
        data: getUserById(resolvedParams.id),
      })
    }

    const result = await query(
      `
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
      WHERE u.id = $1
      `,
      [resolvedParams.id]
    )

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      )
    }

    // Fetch band configuration for this user
    const bandConfigResult = await query(
      `SELECT band_id, band_name, reserved_seats, price_per_seat, is_selected
       FROM user_band_config 
       WHERE user_id = $1 AND is_selected = true`,
      [resolvedParams.id]
    )

    // Fetch billing configuration for this user
    const billingConfigResult = await query(
      `SELECT individual_users, additional_branches, billing_type, total_cost
       FROM user_billing_config 
       WHERE user_id = $1`,
      [resolvedParams.id]
    )

    const userData = result.rows[0]
    userData.bandConfig = bandConfigResult.rows
    userData.billingConfig = billingConfigResult.rows[0] || {
      individual_users: 5,
      additional_branches: 0,
      billing_type: 'monthly',
      total_cost: 0
    }

    return NextResponse.json({
      success: true,
      data: userData,
    })
  } catch (error) {
    console.error('Error fetching user:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch user' },
      { status: 500 }
    )
  }
}

// PUT - Update user
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let email, name, role, branchId, status, password, bandConfig, billingConfig
  let resolvedParams
  
  try {
    // Check authentication (commented out for demo purposes)
    // const session = await getServerSession(authOptions)
    // if (!session) {
    //   return NextResponse.json(
    //     { success: false, error: 'Unauthorized' },
    //     { status: 401 }
    //   )
    // }

    const body = await request.json()
    ;({ email, name, role, branchId, status, password, bandConfig, billingConfig } = body)
    
    // Await params for Next.js 15
    resolvedParams = await params

    // Check if user exists
    const existingUser = await query(
      'SELECT id FROM users WHERE id = $1',
      [resolvedParams.id]
    )

    if (existingUser.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      )
    }

    // Check if email is being changed and if it already exists
    if (email) {
      const emailCheck = await query(
        'SELECT id FROM users WHERE email = $1 AND id != $2',
        [email, resolvedParams.id]
      )

      if (emailCheck.rows.length > 0) {
        return NextResponse.json(
          { success: false, error: 'Email already exists' },
          { status: 409 }
        )
      }
    }

    // Build update query dynamically
    const updateFields: string[] = []
    const values: any[] = []
    let paramCount = 1

    if (email !== undefined) {
      updateFields.push(`email = $${paramCount}`)
      values.push(email)
      paramCount++
    }

    if (name !== undefined) {
      updateFields.push(`name = $${paramCount}`)
      values.push(name)
      paramCount++
    }

    if (role !== undefined) {
      updateFields.push(`role = $${paramCount}`)
      values.push(role)
      paramCount++
    }

    if (branchId !== undefined) {
      updateFields.push(`branch_id = $${paramCount}`)
      values.push(branchId)
      paramCount++
    }

    if (status !== undefined) {
      updateFields.push(`status = $${paramCount}`)
      values.push(status)
      paramCount++
    }

    if (password !== undefined && password.trim() !== '') {
      const bcrypt = require('bcrypt')
      const hashedPassword = await bcrypt.hash(password, 12)
      updateFields.push(`password_hash = $${paramCount}`)
      values.push(hashedPassword)
      paramCount++
    }

    if (updateFields.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No fields to update' },
        { status: 400 }
      )
    }

    updateFields.push(`updated_at = CURRENT_TIMESTAMP`)
    values.push(resolvedParams.id)

    const result = await query(
      `
      UPDATE users 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING 
        id,
        email,
        name,
        role,
        status,
        branch_id as "branchId",
        updated_at as "updatedAt"
      `,
      values
    )

    // Handle band configuration updates if provided
    if (bandConfig && Array.isArray(bandConfig)) {
      // Delete existing band configurations for this user
      await query('DELETE FROM user_band_config WHERE user_id = $1', [resolvedParams.id])
      
      // Insert new band configurations
      for (const band of bandConfig) {
        if (band.is_selected) {
          await query(
            `INSERT INTO user_band_config (user_id, band_id, band_name, reserved_seats, price_per_seat, is_selected)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [resolvedParams.id, band.band_id, band.band_name, band.reserved_seats, band.price_per_seat, band.is_selected]
          )
        }
      }
    }

    // Handle billing configuration updates if provided
    if (billingConfig) {
      await query(
        `INSERT INTO user_billing_config (user_id, individual_users, additional_branches, billing_type, total_cost)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (user_id) 
         DO UPDATE SET 
           individual_users = EXCLUDED.individual_users,
           additional_branches = EXCLUDED.additional_branches,
           billing_type = EXCLUDED.billing_type,
           total_cost = EXCLUDED.total_cost,
           updated_at = CURRENT_TIMESTAMP`,
        [resolvedParams.id, billingConfig.individual_users, billingConfig.additional_branches, billingConfig.billing_type || 'monthly', billingConfig.total_cost]
      )
    }

    return NextResponse.json({
      success: true,
      data: result.rows[0],
      message: 'User updated successfully',
    })
  } catch (error: any) {
    console.error('❌ Database error in PUT /api/users/[id]:', error?.message || 'Unknown error')
    console.error('   Error code:', error?.code)
    console.error('   Falling back to in-memory store')
    
    // Store in memory when database is not available
    const userId = resolvedParams?.id || 'unknown'
    const updatedUser = {
      id: userId,
      name: name || 'Updated User',
      email: email || 'updated@example.com',
      role: role || 'user',
      status: status || 'active',
      branchId: branchId || null,
      branchName: branchId ? `Branch ${branchId}` : null,
      createdAt: getUserById(userId)?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    // Store in persistent memory
    setUser(userId, updatedUser)
    logStoreStats()
    
    return NextResponse.json(
      {
        success: false,
        data: updatedUser,
        message: 'User updated in memory only - NOT saved to database!',
        warning: "Database connection failed. Changes will be lost on server restart!",
        error: error?.message,
        errorCode: error?.code
      },
      { status: 200 }
    )
  }
}

// DELETE - Delete user
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check authentication (commented out for demo purposes)
    // const session = await getServerSession(authOptions)
    // if (!session) {
    //   return NextResponse.json(
    //     { success: false, error: 'Unauthorized' },
    //     { status: 401 }
    //   )
    // }

    // Await params for Next.js 15
    const resolvedParams = await params

    // Prevent deleting demo users
    const demoUserCheck = await query(
      'SELECT email FROM users WHERE id = $1',
      [resolvedParams.id]
    )

    if (demoUserCheck.rows.length > 0) {
      const userEmail = demoUserCheck.rows[0].email
      if (userEmail === 'demo@example.com' || userEmail === 'admin@garage360.com') {
        return NextResponse.json(
          { success: false, error: 'Cannot delete demo users' },
          { status: 403 }
        )
      }
    }

    // Soft delete - set status to inactive
    const result = await query(
      `
      UPDATE users 
      SET status = 'inactive', updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING id, email, name
      `,
      [resolvedParams.id]
    )

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'User deactivated successfully',
      data: result.rows[0],
    })
  } catch (error: any) {
    console.error('❌ Database error in DELETE /api/users/[id]:', error.message)
    console.error('   Falling back to in-memory store')
    
    // Await params for Next.js 15
    const resolvedParams = await params
    const userId = resolvedParams.id
    
    // Soft delete in memory - set status to inactive
    const existingUser = getUserById(userId)
    if (existingUser) {
      const updatedUser = {
        ...existingUser,
        status: 'inactive',
        updatedAt: new Date().toISOString()
      }
      setUser(userId, updatedUser)
      logStoreStats()
      
      return NextResponse.json({
        success: false,
        message: 'User deactivated in memory only - NOT saved to database!',
        warning: 'Database connection failed. Changes will be lost on server restart!',
        data: updatedUser,
        error: error.message
      })
    }
    
    return NextResponse.json(
      { success: false, error: 'User not found' },
      { status: 404 }
    )
  }
}
