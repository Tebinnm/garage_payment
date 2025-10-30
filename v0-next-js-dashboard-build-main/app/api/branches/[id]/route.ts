import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { withAuth, AuthenticatedUser, requireAuth } from '@/lib/api-auth-middleware'

// GET - Fetch specific branch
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

    const result = await query(
      `
      SELECT 
        id,
        name,
        location,
        capacity,
        revenue,
        active_users as "activeUsers",
        status,
        created_at as "createdAt",
        updated_at as "updatedAt"
      FROM branches
      WHERE id = $1
      `,
      [resolvedParams.id]
    )

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Branch not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: result.rows[0],
    })
  } catch (error) {
    console.error('Error fetching branch:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch branch' },
      { status: 500 }
    )
  }
}

// PUT - Update branch
export async function PUT(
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

    const body = await request.json()
    const { name, location, capacity, status } = body

    // Check if branch exists
    const existingBranch = await query(
      'SELECT id FROM branches WHERE id = $1',
      [resolvedParams.id]
    )

    if (existingBranch.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Branch not found' },
        { status: 404 }
      )
    }

    // Build update query dynamically
    const updateFields: string[] = []
    const values: any[] = []
    let paramCount = 1

    if (name !== undefined) {
      updateFields.push(`name = $${paramCount}`)
      values.push(name)
      paramCount++
    }

    if (location !== undefined) {
      updateFields.push(`location = $${paramCount}`)
      values.push(location)
      paramCount++
    }

    if (capacity !== undefined) {
      updateFields.push(`capacity = $${paramCount}`)
      values.push(capacity)
      paramCount++
    }

    if (status !== undefined) {
      updateFields.push(`status = $${paramCount}`)
      values.push(status)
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
      UPDATE branches 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING 
        id,
        name,
        location,
        capacity,
        revenue,
        active_users as "activeUsers",
        status,
        updated_at as "updatedAt"
      `,
      values
    )

    return NextResponse.json({
      success: true,
      data: result.rows[0],
      message: 'Branch updated successfully',
    })
  } catch (error) {
    console.error('Error updating branch:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update branch' },
      { status: 500 }
    )
  }
}

// DELETE - Delete branch
export async function DELETE(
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

    // Check if branch has associated users or payments
    const userCount = await query(
      'SELECT COUNT(*) as count FROM users WHERE branch_id = $1 AND status = $2',
      [resolvedParams.id, 'active']
    )

    const paymentCount = await query(
      'SELECT COUNT(*) as count FROM payments WHERE branch_id = $1',
      [resolvedParams.id]
    )

    if (userCount.rows[0].count > 0) {
      return NextResponse.json(
        { success: false, error: 'Cannot delete branch with active users' },
        { status: 400 }
      )
    }

    // Soft delete - set status to inactive
    const result = await query(
      `
      UPDATE branches 
      SET status = 'inactive', updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING id, name, location
      `,
      [resolvedParams.id]
    )

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Branch not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Branch deactivated successfully',
      data: result.rows[0],
    })
  } catch (error) {
    console.error('Error deleting branch:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete branch' },
      { status: 500 }
    )
  }
}
