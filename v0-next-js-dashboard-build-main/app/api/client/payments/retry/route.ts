import { NextRequest, NextResponse } from 'next/server'
import { withAuth, AuthenticatedUser } from '@/lib/api-auth-middleware'
import { query } from '@/lib/db'

// Retry failed payment - for logged-in user only
async function retryPaymentHandler(request: NextRequest, user: AuthenticatedUser) {
  try {
    const body = await request.json()
    const { paymentId } = body

    if (!paymentId) {
      return NextResponse.json({
        success: false,
        error: 'Payment ID is required'
      }, { status: 400 })
    }

    const userId = user.id

    // Verify the payment belongs to the user
    const paymentCheck = await query(
      `SELECT id, user_id, current_status, retry_count 
       FROM payment_history 
       WHERE payment_id = $1 AND user_id = $2`,
      [paymentId, userId]
    )

    if (paymentCheck.rows.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'Payment not found or access denied'
      }, { status: 404 })
    }

    const payment = paymentCheck.rows[0]

    // Check if payment can be retried
    if (payment.current_status === 'completed') {
      return NextResponse.json({
        success: false,
        error: 'Payment already completed'
      }, { status: 400 })
    }

    if (payment.retry_count >= 3) {
      return NextResponse.json({
        success: false,
        error: 'Maximum retry attempts reached'
      }, { status: 400 })
    }

    // Simulate payment retry (in production, this would call actual payment gateway)
    const retrySuccess = Math.random() > 0.3 // 70% success rate

    // Update payment status
    const newStatus = retrySuccess ? 'completed' : 'failed'
    const newRetryCount = payment.retry_count + 1
    const failureReason = retrySuccess ? null : 'Payment gateway error - please try again'

    await query(
      `UPDATE payment_history 
       SET current_status = $1,
           retry_count = $2,
           failure_reason = $3,
           status_change_reason = $4,
           updated_at = NOW()
       WHERE payment_id = $5 AND user_id = $6`,
      [
        newStatus,
        newRetryCount,
        failureReason,
        retrySuccess ? 'Payment retry successful' : 'Payment retry failed',
        paymentId,
        userId
      ]
    )

    return NextResponse.json({
      success: true,
      message: retrySuccess ? 'Payment retry successful' : 'Payment retry failed',
      data: {
        paymentId,
        status: newStatus,
        retryCount: newRetryCount,
        canRetry: newRetryCount < 3 && !retrySuccess
      }
    })
  } catch (error: any) {
    console.error('Error retrying payment:', error)
    
    return NextResponse.json({
      success: false,
      error: 'Failed to retry payment',
      details: error.message
    }, { status: 500 })
  }
}

// Export with authentication
export async function POST(request: NextRequest) {
  return withAuth(request, retryPaymentHandler)
}

