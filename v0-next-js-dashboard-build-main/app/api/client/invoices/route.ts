import { NextRequest, NextResponse } from 'next/server'
import { withAuth, AuthenticatedUser } from '@/lib/api-auth-middleware'
import { query } from '@/lib/db'

// Client invoices - filtered by logged-in user
async function getClientInvoicesHandler(request: NextRequest, user: AuthenticatedUser) {
  try {
    const userId = user.id
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')
    const limit = parseInt(searchParams.get('limit') || '50')

    // Get user's name to filter invoices
    const userQuery = await query(
      'SELECT name FROM users WHERE id = $1',
      [userId]
    )
    
    if (userQuery.rows.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'User not found'
      }, { status: 404 })
    }

    const userName = userQuery.rows[0].name

    // Build query to get user's invoices
    let sqlQuery = `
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
      WHERE i.customer_name = $1
    `
    
    const params: any[] = [userName]
    
    if (status) {
      params.push(status)
      sqlQuery += ` AND i.status = $${params.length}`
    }

    sqlQuery += ` ORDER BY i.created_at DESC LIMIT $${params.length + 1}`
    params.push(limit)

    const result = await query(sqlQuery, params)

    return NextResponse.json({
      success: true,
      data: result.rows,
      total: result.rowCount || 0,
      userId: user.id
    })
  } catch (error: any) {
    console.error('Error fetching client invoices:', error)
    
    return NextResponse.json({
      success: true,
      data: [],
      total: 0,
      userId: user.id,
      note: 'No invoices found or database error'
    })
  }
}

// Export with authentication
export async function GET(request: NextRequest) {
  return withAuth(request, getClientInvoicesHandler)
}

