import { NextRequest, NextResponse } from 'next/server'
import { withAuth, AuthenticatedUser } from '@/lib/api-auth-middleware'
import { query } from '@/lib/db'

// Client stats - filtered by logged-in user
async function getClientStatsHandler(request: NextRequest, user: AuthenticatedUser) {
  try {
    const userId = user.id

    // Get user's total payments count (excluding failed payments)
    const paymentsCountQuery = await query(
      `SELECT COUNT(*) as count FROM payment_history WHERE user_id = $1 AND current_status != 'failed'`,
      [userId]
    )
    const totalPayments = parseInt(paymentsCountQuery.rows[0]?.count || '0')

    // Get user's pending invoices count
    const pendingInvoicesQuery = await query(
      `SELECT COUNT(*) as count FROM invoices 
       WHERE status = 'pending' 
       AND customer_name = (SELECT name FROM users WHERE id = $1)`,
      [userId]
    )
    const pendingInvoices = parseInt(pendingInvoicesQuery.rows[0]?.count || '0')

    // Get user's active band configurations count
    const activeBandsQuery = await query(
      `SELECT COUNT(*) as count FROM user_band_config 
       WHERE user_id = $1 AND is_selected = true`,
      [userId]
    )
    const activeBands = parseInt(activeBandsQuery.rows[0]?.count || '0')

    // Get user's total spending
    const totalSpendingQuery = await query(
      `SELECT COALESCE(SUM(amount), 0) as total 
       FROM payment_history 
       WHERE user_id = $1 AND current_status = 'completed'`,
      [userId]
    )
    const totalSpending = parseFloat(totalSpendingQuery.rows[0]?.total || '0')

    // Get user's current month spending
    const currentMonthQuery = await query(
      `SELECT COALESCE(SUM(amount), 0) as total 
       FROM payment_history 
       WHERE user_id = $1 
       AND current_status = 'completed'
       AND DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)`,
      [userId]
    )
    const currentMonthSpending = parseFloat(currentMonthQuery.rows[0]?.total || '0')

    // Get user's billing configuration
    const billingConfigQuery = await query(
      `SELECT * FROM user_billing_config WHERE user_id = $1`,
      [userId]
    )
    const billingConfig = billingConfigQuery.rows[0] || {
      individual_users: 5,
      additional_branches: 0,
      billing_type: 'monthly',
      total_cost: 0
    }

    // Get user's failed payments count
    const failedPaymentsQuery = await query(
      `SELECT COUNT(*) as count FROM payment_history 
       WHERE user_id = $1 AND current_status = 'failed'`,
      [userId]
    )
    const failedPayments = parseInt(failedPaymentsQuery.rows[0]?.count || '0')

    return NextResponse.json({
      success: true,
      data: {
        totalPayments,
        pendingInvoices,
        activeBands,
        failedPayments,
        totalSpending,
        currentMonthSpending,
        billingConfig,
        userId: user.id,
        userName: user.email,
        userRole: user.role
      }
    })
  } catch (error: any) {
    console.error('Error fetching client stats:', error)
    
    // Return default stats on error
    return NextResponse.json({
      success: true,
      data: {
        totalPayments: 0,
        pendingInvoices: 0,
        activeBands: 0,
        failedPayments: 0,
        totalSpending: 0,
        currentMonthSpending: 0,
        billingConfig: {
          individual_users: 5,
          additional_branches: 0,
          billing_type: 'monthly',
          total_cost: 0
        },
        userId: user.id,
        userName: user.email,
        userRole: user.role,
        note: 'Using default values - database error'
      }
    })
  }
}

// Export with authentication
export async function GET(request: NextRequest) {
  return withAuth(request, getClientStatsHandler)
}

