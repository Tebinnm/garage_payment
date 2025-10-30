import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { withAuth, AuthenticatedUser, requireAuth } from '@/lib/api-auth-middleware'

// GET - Fetch specific payment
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
        p.id,
        p.customer_name as "customerName",
        p.amount,
        p.band_type as "bandType",
        p.branch_id as "branchId",
        p.branch_name as "branch",
        p.status,
        p.payment_method as "paymentMethod",
        p.transaction_id as "transactionId",
        p.created_at as "date",
        p.updated_at as "updatedAt"
      FROM payments p
      WHERE p.id = $1
      `,
      [resolvedParams.id]
    )

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Payment not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: result.rows[0],
    })
  } catch (error) {
    console.error('Error fetching payment:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch payment' },
      { status: 500 }
    )
  }
}

// PUT - Update payment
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
    const { customerName, amount, bandType, branch, paymentMethod, status } = body

    // Check if payment exists
    const existingPayment = await query(
      'SELECT id FROM payments WHERE id = $1',
      [resolvedParams.id]
    )

    if (existingPayment.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Payment not found' },
        { status: 404 }
      )
    }

    // Get branch ID if branch name is provided
    let branchId = null
    if (branch) {
      const branchResult = await query(
        'SELECT id FROM branches WHERE name = $1',
        [branch]
      )
      branchId = branchResult.rows[0]?.id
    }

    // Build update query dynamically
    const updateFields: string[] = []
    const values: any[] = []
    let paramCount = 1

    if (customerName !== undefined) {
      updateFields.push(`customer_name = $${paramCount}`)
      values.push(customerName)
      paramCount++
    }

    if (amount !== undefined) {
      updateFields.push(`amount = $${paramCount}`)
      values.push(amount)
      paramCount++
    }

    if (bandType !== undefined) {
      updateFields.push(`band_type = $${paramCount}`)
      values.push(bandType)
      paramCount++
    }

    if (branch !== undefined) {
      updateFields.push(`branch_name = $${paramCount}`)
      values.push(branch)
      paramCount++
      
      if (branchId) {
        updateFields.push(`branch_id = $${paramCount}`)
        values.push(branchId)
        paramCount++
      }
    }

    if (paymentMethod !== undefined) {
      updateFields.push(`payment_method = $${paramCount}`)
      values.push(paymentMethod)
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
      UPDATE payments 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING 
        id,
        customer_name as "customerName",
        amount,
        band_type as "bandType",
        branch_name as "branch",
        payment_method as "paymentMethod",
        status,
        updated_at as "updatedAt"
      `,
      values
    )

    return NextResponse.json({
      success: true,
      data: result.rows[0],
      message: 'Payment updated successfully',
    })
  } catch (error) {
    console.error('Error updating payment:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update payment' },
      { status: 500 }
    )
  }
}

// DELETE - Delete payment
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

    const result = await query(
      `
      DELETE FROM payments 
      WHERE id = $1
      RETURNING id, customer_name as "customerName", amount
      `,
      [resolvedParams.id]
    )

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Payment not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Payment deleted successfully',
      data: result.rows[0],
    })
  } catch (error) {
    console.error('Error deleting payment:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete payment' },
      { status: 500 }
    )
  }
}
