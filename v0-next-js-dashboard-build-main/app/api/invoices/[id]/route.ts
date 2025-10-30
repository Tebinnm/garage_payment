import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { withAuth, AuthenticatedUser, requireAuth } from '@/lib/api-auth-middleware'

// GET - Fetch specific invoice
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
        i.id,
        i.invoice_number as "invoiceNumber",
        i.payment_id as "paymentId",
        i.customer_name as "customerName",
        i.amount,
        i.status,
        i.due_date as "dueDate",
        i.issued_date as "issuedDate",
        i.branch_id as "branchId",
        b.name as "branchName",
        i.created_at as "createdAt",
        i.updated_at as "updatedAt"
      FROM invoices i
      LEFT JOIN branches b ON i.branch_id = b.id
      WHERE i.id = $1
      `,
      [resolvedParams.id]
    )

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Invoice not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: result.rows[0],
    })
  } catch (error) {
    console.error('Error fetching invoice:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch invoice' },
      { status: 500 }
    )
  }
}

// PUT - Update invoice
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
    const { customerName, amount, status, dueDate, branchId } = body

    // Check if invoice exists
    const existingInvoice = await query(
      'SELECT id FROM invoices WHERE id = $1',
      [resolvedParams.id]
    )

    if (existingInvoice.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Invoice not found' },
        { status: 404 }
      )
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

    if (status !== undefined) {
      updateFields.push(`status = $${paramCount}`)
      values.push(status)
      paramCount++
    }

    if (dueDate !== undefined) {
      updateFields.push(`due_date = $${paramCount}`)
      values.push(dueDate)
      paramCount++
    }

    if (branchId !== undefined) {
      updateFields.push(`branch_id = $${paramCount}`)
      values.push(branchId)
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
      UPDATE invoices 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING 
        id,
        invoice_number as "invoiceNumber",
        customer_name as "customerName",
        amount,
        status,
        due_date as "dueDate",
        branch_id as "branchId",
        updated_at as "updatedAt"
      `,
      values
    )

    return NextResponse.json({
      success: true,
      data: result.rows[0],
      message: 'Invoice updated successfully',
    })
  } catch (error) {
    console.error('Error updating invoice:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update invoice' },
      { status: 500 }
    )
  }
}

// DELETE - Delete invoice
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
      DELETE FROM invoices 
      WHERE id = $1
      RETURNING id, invoice_number as "invoiceNumber", customer_name as "customerName"
      `,
      [resolvedParams.id]
    )

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Invoice not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Invoice deleted successfully',
      data: result.rows[0],
    })
  } catch (error) {
    console.error('Error deleting invoice:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete invoice' },
      { status: 500 }
    )
  }
}
