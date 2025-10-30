import { NextRequest, NextResponse } from 'next/server'
import { withAuth, AuthenticatedUser } from '@/lib/api-auth-middleware'

// Internal handler for GET - Fetch all branches
async function getBranchesHandler(request: NextRequest, user?: AuthenticatedUser) {
  try {
    // Authentication is handled by withAuth wrapper
    // Try to import and use database
    const { query } = await import('@/lib/db')
    
    const result = await query(`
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
      WHERE status = 'active'
      ORDER BY created_at DESC
    `)

    return NextResponse.json({
      success: true,
      data: result.rows,
      total: result.rowCount || 0,
    })
  } catch (error: any) {
    console.warn('Database not available, returning sample data:', error?.message || 'Unknown error')
    
    // Return sample data when database is not available
    const sampleBranches = [
      {
        id: 1,
        name: "Dubai Marina",
        location: "Dubai Marina, UAE",
        capacity: 500,
        revenue: 125000,
        activeUsers: 450,
        status: "active",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 2,
        name: "Business Bay",
        location: "Business Bay, Dubai",
        capacity: 400,
        revenue: 98000,
        activeUsers: 380,
        status: "active",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 3,
        name: "Downtown Dubai",
        location: "Downtown, Dubai",
        capacity: 600,
        revenue: 142000,
        activeUsers: 520,
        status: "active",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ]

    return NextResponse.json({
      success: true,
      data: sampleBranches,
      total: sampleBranches.length,
      note: "Using sample data - database not available"
    })
  }
}

// Export GET with authentication
export async function GET(request: NextRequest) {
  return withAuth(request, getBranchesHandler)
}

// Internal handler for POST - Create new branch
async function createBranchHandler(request: NextRequest, user?: AuthenticatedUser) {
  try {
    // Authentication is handled by withAuth wrapper
    const body = await request.json()
    const { name, location, capacity } = body

    if (!name || !location) {
      return NextResponse.json(
        { success: false, error: 'Name and location are required' },
        { status: 400 }
      )
    }

    // Try to import and use database
    const { query } = await import('@/lib/db')
    
    const result = await query(
      `
      INSERT INTO branches (name, location, capacity, revenue, active_users, status)
      VALUES ($1, $2, $3, 0, 0, 'active')
      RETURNING 
        id,
        name,
        location,
        capacity,
        revenue,
        active_users as "activeUsers",
        status,
        created_at as "createdAt",
        updated_at as "updatedAt"
      `,
      [name, location, capacity || 0]
    )

    return NextResponse.json(
      {
        success: true,
        data: result.rows[0],
        message: 'Branch created successfully',
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating branch:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create branch' },
      { status: 500 }
    )
  }
}

// Export POST with authentication
export async function POST(request: NextRequest) {
  return withAuth(request, createBranchHandler)
}