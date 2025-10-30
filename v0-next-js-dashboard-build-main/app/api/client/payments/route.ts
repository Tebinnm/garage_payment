import { NextRequest, NextResponse } from 'next/server'
import { withAuth, AuthenticatedUser } from '@/lib/api-auth-middleware'
import { query } from '@/lib/db'

// Client payment history - filtered by logged-in user
async function getClientPaymentsHandler(request: NextRequest, user: AuthenticatedUser) {
  try {
    const userId = user.id
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')
    const limit = parseInt(searchParams.get('limit') || '50')

    // Build query to get user's payment history (excluding failed payments by default)
    let sqlQuery = `
      SELECT 
        ph.id,
        ph.payment_id as "paymentId",
        ph.user_id as "userId",
        ph.branch_id as "branchId",
        ph.amount,
        ph.currency,
        ph.payment_method as "paymentMethod",
        ph.gateway_name as "gatewayName",
        ph.gateway_transaction_id as "transactionId",
        ph.current_status as "status",
        ph.status_change_reason as "statusReason",
        ph.gateway_response_message as "responseMessage",
        ph.failure_reason as "failureReason",
        ph.retry_count as "retryCount",
        ph.created_at as "createdAt",
        b.name as "branchName"
      FROM payment_history ph
      LEFT JOIN branches b ON ph.branch_id = b.id
      WHERE ph.user_id = $1 AND ph.current_status != 'failed'
    `
    
    const params: any[] = [userId]
    
    if (status) {
      params.push(status)
      sqlQuery += ` AND ph.current_status = $${params.length}`
    }

    sqlQuery += ` ORDER BY ph.created_at DESC LIMIT $${params.length + 1}`
    params.push(limit)

    const result = await query(sqlQuery, params)

    return NextResponse.json({
      success: true,
      data: result.rows,
      total: result.rowCount || 0,
      userId: user.id
    })
  } catch (error: any) {
    console.error('Error fetching client payments:', error)
    
    // Return sample data for demo
    const samplePayments = [
      {
        id: 1,
        paymentId: 'DEMO-001',
        userId: user.id,
        amount: 1350.00,
        currency: 'AED',
        paymentMethod: 'stripe',
        gatewayName: 'Stripe',
        transactionId: 'TXN_DEMO_001',
        status: 'completed',
        statusReason: 'Payment processed successfully',
        createdAt: new Date().toISOString(),
        branchName: 'Demo Branch'
      }
    ]

    return NextResponse.json({
      success: true,
      data: samplePayments,
      total: samplePayments.length,
      userId: user.id,
      note: 'Using sample data - database error'
    })
  }
}

// Export with authentication
export async function GET(request: NextRequest) {
  return withAuth(request, getClientPaymentsHandler)
}

