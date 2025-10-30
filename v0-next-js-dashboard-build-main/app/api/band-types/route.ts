import { NextRequest, NextResponse } from 'next/server'
import { withAuth, AuthenticatedUser } from '@/lib/api-auth-middleware'

// Internal handler for GET - Fetch all band types
async function getBandTypesHandler(request: NextRequest, user?: AuthenticatedUser) {
  try {
    const { query } = await import('@/lib/db')
    
    const result = await query(`
      SELECT 
        id,
        name,
        description,
        price,
        status,
        created_at as "createdAt",
        updated_at as "updatedAt"
      FROM band_types
      WHERE status = 'active'
      ORDER BY price ASC
    `)

    return NextResponse.json({
      success: true,
      data: result.rows,
      total: result.rowCount || 0,
    })
  } catch (error: any) {
    console.error('Error fetching band types:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch band types',
      message: error.message || 'Database error'
    }, { status: 500 })
  }
}

// Export the GET handler with authentication
export async function GET(request: NextRequest) {
  return withAuth(request, getBandTypesHandler)
}
