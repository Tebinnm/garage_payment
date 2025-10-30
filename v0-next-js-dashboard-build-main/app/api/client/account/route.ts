import { NextRequest, NextResponse } from 'next/server'
import { withAuth, AuthenticatedUser } from '@/lib/api-auth-middleware'
import { query } from '@/lib/db'

// Client account info - logged-in user's data only
async function getClientAccountHandler(request: NextRequest, user: AuthenticatedUser) {
  try {
    const userId = user.id

    // Get user details
    const userQuery = await query(
      `SELECT 
        u.id,
        u.email,
        u.name,
        u.role,
        u.status,
        u.branch_id as "branchId",
        b.name as "branchName",
        b.location as "branchLocation",
        u.created_at as "createdAt"
      FROM users u
      LEFT JOIN branches b ON u.branch_id = b.id
      WHERE u.id = $1`,
      [userId]
    )

    if (userQuery.rows.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'User not found'
      }, { status: 404 })
    }

    const userData = userQuery.rows[0]

    // Get user's band configurations
    const bandConfigQuery = await query(
      `SELECT 
        band_id as "bandId",
        band_name as "bandName",
        reserved_seats as "reservedSeats",
        price_per_seat as "pricePerSeat",
        is_selected as "isSelected",
        created_at as "createdAt"
      FROM user_band_config 
      WHERE user_id = $1 AND is_selected = true
      ORDER BY band_id`,
      [userId]
    )

    // Get user's billing configuration
    const billingConfigQuery = await query(
      `SELECT 
        individual_users as "individualUsers",
        additional_branches as "additionalBranches",
        billing_type as "billingType",
        total_cost as "totalCost",
        created_at as "createdAt",
        updated_at as "updatedAt"
      FROM user_billing_config 
      WHERE user_id = $1`,
      [userId]
    )

    const billingConfig = billingConfigQuery.rows[0] || {
      individualUsers: 5,
      additionalBranches: 0,
      billingType: 'monthly',
      totalCost: 0
    }

    // Calculate subscription details
    const bandConfigs = bandConfigQuery.rows
    const bandCost = bandConfigs.reduce((total, band) => {
      return total + (band.reservedSeats * band.pricePerSeat)
    }, 0)

    const subscriptionDetails = {
      monthlyCost: bandCost,
      activeBands: bandConfigs.length,
      totalReservedSeats: bandConfigs.reduce((total, band) => total + band.reservedSeats, 0),
      billingType: billingConfig.billingType,
      nextBillingDate: getNextBillingDate(billingConfig.billingType)
    }

    return NextResponse.json({
      success: true,
      data: {
        user: userData,
        bandConfigs: bandConfigs,
        billingConfig: billingConfig,
        subscription: subscriptionDetails
      }
    })
  } catch (error: any) {
    console.error('Error fetching client account:', error)
    
    // Return basic user info on error
    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          branchId: user.branchId
        },
        bandConfigs: [],
        billingConfig: {
          individualUsers: 5,
          additionalBranches: 0,
          billingType: 'monthly',
          totalCost: 0
        },
        subscription: {
          monthlyCost: 0,
          activeBands: 0,
          totalReservedSeats: 0,
          billingType: 'monthly',
          nextBillingDate: getNextBillingDate('monthly')
        },
        note: 'Using default values - database error'
      }
    })
  }
}

// Helper function to calculate next billing date
function getNextBillingDate(billingType: string): string {
  const now = new Date()
  
  if (billingType === 'monthly') {
    now.setMonth(now.getMonth() + 1)
  } else if (billingType === 'yearly') {
    now.setFullYear(now.getFullYear() + 1)
  }
  
  return now.toISOString().split('T')[0]
}

// Export with authentication
export async function GET(request: NextRequest) {
  return withAuth(request, getClientAccountHandler)
}

