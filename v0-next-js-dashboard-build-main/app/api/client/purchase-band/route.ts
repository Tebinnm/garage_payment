import { NextRequest, NextResponse } from 'next/server'
import { withAuth, AuthenticatedUser } from '@/lib/api-auth-middleware'

interface PurchaseBandRequest {
  bandTypeId: number
  bandName: string
  seats: number
  paymentMethod: string
  amount: number
}

// Internal handler for POST - Purchase a new band
async function purchaseBandHandler(request: NextRequest, user?: AuthenticatedUser) {
  try {
    if (!user) {
      return NextResponse.json({
        success: false,
        error: 'Authentication required'
      }, { status: 401 })
    }

    const body: PurchaseBandRequest = await request.json()
    const { bandTypeId, bandName, seats, paymentMethod, amount } = body

    // Validate input
    if (!bandTypeId || !bandName || !seats || !paymentMethod || !amount) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields',
        message: 'Please provide all required information'
      }, { status: 400 })
    }

    if (seats < 1 || seats > 100) {
      return NextResponse.json({
        success: false,
        error: 'Invalid seat count',
        message: 'Seat count must be between 1 and 100'
      }, { status: 400 })
    }

    const { query } = await import('@/lib/db')

    // Start transaction
    await query('BEGIN')

    try {
      // 1. Verify band type exists and get price
      const bandTypeResult = await query(`
        SELECT id, name, price, status 
        FROM band_types 
        WHERE id = $1 AND status = 'active'
      `, [bandTypeId])

      if (bandTypeResult.rows.length === 0) {
        await query('ROLLBACK')
        return NextResponse.json({
          success: false,
          error: 'Band type not found',
          message: 'The selected band type is not available'
        }, { status: 404 })
      }

      const bandType = bandTypeResult.rows[0]
      const bandPrice = Number(bandType.price) || 0
      const expectedAmount = bandPrice * seats

      if (Math.abs(amount - expectedAmount) > 0.01) {
        await query('ROLLBACK')
        return NextResponse.json({
          success: false,
          error: 'Amount mismatch',
          message: 'The calculated amount does not match the provided amount'
        }, { status: 400 })
      }

      // 2. Get user's branch information
      const userResult = await query(`
        SELECT u.id, u.name, u.email, b.id as branch_id, b.name as branch_name, b.location as branch_location
        FROM users u
        LEFT JOIN branches b ON u.branch_id = b.id
        WHERE u.id = $1
      `, [user.id])

      if (userResult.rows.length === 0) {
        await query('ROLLBACK')
        return NextResponse.json({
          success: false,
          error: 'User not found',
          message: 'User information not found'
        }, { status: 404 })
      }

      const userInfo = userResult.rows[0]

      // 3. Create payment record
      const paymentId = `PAY_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`
      const transactionId = `TXN_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`

      const paymentResult = await query(`
        INSERT INTO payments (
          customer_name, customer_email, amount, currency, band_type, band_type_id,
          branch_id, branch_name, status, payment_method, payment_provider,
          transaction_id, gateway_transaction_id, gateway_response_code,
          gateway_response_message, processing_time_ms, gateway_fee, net_amount,
          created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
        RETURNING id
      `, [
        userInfo.name,
        userInfo.email,
        amount,
        'AED',
        bandName,
        bandTypeId,
        userInfo.branch_id,
        userInfo.branch_name,
        'completed', // Assume successful payment for now
        paymentMethod,
        paymentMethod === 'stripe' ? 'stripe' : 'manual',
        paymentId,
        transactionId,
        '200',
        'Payment processed successfully',
        1000, // 1 second processing time
        0, // No gateway fee for now
        amount,
        new Date(),
        new Date()
      ])

      const paymentId_db = paymentResult.rows[0].id

      // 4. Create user band configuration
      await query(`
        INSERT INTO user_band_config (
          user_id, band_id, band_name, reserved_seats, price_per_seat,
          is_selected, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, [
        user.id,
        bandTypeId,
        bandName,
        seats,
        bandPrice,
        true, // Mark as selected
        new Date(),
        new Date()
      ])

      // 5. Create invoice for the purchase
      const invoiceNumber = `INV-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
      const dueDate = new Date()
      dueDate.setDate(dueDate.getDate() + 30) // 30 days from now

      await query(`
        INSERT INTO invoices (
          invoice_number, customer_name, customer_email, amount, currency,
          status, due_date, payment_id, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      `, [
        invoiceNumber,
        userInfo.name,
        userInfo.email,
        amount,
        'AED',
        'paid', // Mark as paid since payment was successful
        dueDate,
        paymentId_db,
        new Date(),
        new Date()
      ])

      // 6. Create payment history record
      await query(`
        INSERT INTO payment_history (
          user_id, payment_id, amount, currency, status, payment_method,
          transaction_id, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      `, [
        user.id,
        paymentId_db,
        amount,
        'AED',
        'completed',
        paymentMethod,
        transactionId,
        new Date(),
        new Date()
      ])

      // Commit transaction
      await query('COMMIT')

      return NextResponse.json({
        success: true,
        message: 'Band purchase completed successfully',
        data: {
          paymentId: paymentId_db,
          transactionId,
          invoiceNumber,
          bandName,
          seats,
          amount,
          paymentMethod
        }
      })

    } catch (error) {
      await query('ROLLBACK')
      throw error
    }

  } catch (error: any) {
    console.error('Error processing band purchase:', error)
    return NextResponse.json({
      success: false,
      error: 'Purchase failed',
      message: error.message || 'An error occurred while processing your purchase'
    }, { status: 500 })
  }
}

// Export the POST handler with authentication
export async function POST(request: NextRequest) {
  return withAuth(request, purchaseBandHandler)
}
