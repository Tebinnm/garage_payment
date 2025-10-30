import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

// GET - Fetch band configuration for a specific branch
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ branchId: string }> }
) {
  try {
    const resolvedParams = await params
    const branchId = resolvedParams.branchId

    console.log(`📥 GET /api/band-config/${branchId} - Fetching configuration`)

    // Get selected bands for this branch
    const bandsResult = await query(
      `SELECT band_id, band_name, seats, cost_per_seat, is_selected
       FROM branch_band_config
       WHERE branch_id = $1 AND is_selected = true
       ORDER BY band_id`,
      [branchId]
    )

    // Get additional users configuration
    const additionalUsersResult = await query(
      `SELECT additional_users_count, cost_per_user
       FROM branch_additional_users
       WHERE branch_id = $1`,
      [branchId]
    )

    const selectedBands = bandsResult.rows.map(row => row.band_id)
    const additionalUsers = additionalUsersResult.rows.length > 0 
      ? additionalUsersResult.rows[0].additional_users_count 
      : 5 // default value

    console.log(`✅ Loaded config for branch ${branchId}:`, { selectedBands, additionalUsers })

    return NextResponse.json({
      success: true,
      data: {
        selectedBands,
        additionalUsers,
        bandDetails: bandsResult.rows,
      },
    })
  } catch (error: any) {
    console.error('❌ Error fetching band configuration:', error.message)
    
    // Return default configuration if database fails
    return NextResponse.json({
      success: true,
      data: {
        selectedBands: [1, 3], // default
        additionalUsers: 5,
        bandDetails: [],
      },
      warning: 'Using default configuration - database unavailable',
    })
  }
}

// PUT - Update band configuration for a specific branch
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ branchId: string }> }
) {
  try {
    const resolvedParams = await params
    const branchId = resolvedParams.branchId
    const body = await request.json()
    const { selectedBands, additionalUsers } = body

    console.log(`📤 PUT /api/band-config/${branchId} - Saving configuration`)
    console.log(`💾 Data:`, { selectedBands, additionalUsers })

    // Available bands definition (should match the modal)
    const availableBands = [
      { id: 1, name: "Band 1", seats: 100, costPerSeat: 100 },
      { id: 2, name: "Band 2", seats: 80, costPerSeat: 90 },
      { id: 3, name: "Band 3", seats: 15, costPerSeat: 90 },
      { id: 4, name: "Band 4", seats: 20, costPerSeat: 85 },
      { id: 5, name: "Band 5", seats: 75, costPerSeat: 80 },
      { id: 6, name: "Band 6", seats: 50, costPerSeat: 75 },
    ]

    // Begin transaction
    const client = await query('BEGIN', [])

    try {
      // Delete all existing band configurations for this branch
      await query('DELETE FROM branch_band_config WHERE branch_id = $1', [branchId])

      // Insert new band configurations
      for (const bandId of selectedBands) {
        const band = availableBands.find(b => b.id === bandId)
        if (band) {
          await query(
            `INSERT INTO branch_band_config (branch_id, band_id, band_name, seats, cost_per_seat, is_selected)
             VALUES ($1, $2, $3, $4, $5, true)`,
            [branchId, band.id, band.name, band.seats, band.costPerSeat]
          )
        }
      }

      // Update or insert additional users configuration
      await query(
        `INSERT INTO branch_additional_users (branch_id, additional_users_count, cost_per_user)
         VALUES ($1, $2, 45.00)
         ON CONFLICT (branch_id) 
         DO UPDATE SET additional_users_count = $2, updated_at = CURRENT_TIMESTAMP`,
        [branchId, additionalUsers || 0]
      )

      // Commit transaction
      await query('COMMIT', [])

      console.log(`✅ Band configuration SAVED successfully for branch ${branchId}`)
      console.log(`   - Selected bands: [${selectedBands.join(', ')}]`)
      console.log(`   - Additional users: ${additionalUsers}`)

      return NextResponse.json({
        success: true,
        message: 'Band configuration saved successfully',
        data: { selectedBands, additionalUsers },
      })
    } catch (error: any) {
      // Rollback on error
      await query('ROLLBACK', [])
      throw error
    }
  } catch (error: any) {
    console.error('❌ Error saving band configuration:', error.message)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to save band configuration',
        message: error.message,
      },
      { status: 500 }
    )
  }
}

