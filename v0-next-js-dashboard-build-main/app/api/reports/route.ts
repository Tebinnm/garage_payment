import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

// GET - Fetch reports data for charts
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const timeRange = searchParams.get('timeRange') || 'last-7-days'

    // Calculate date range
    let dateCondition = ''
    let daysAgo = 7

    switch (timeRange) {
      case 'last-7-days':
        daysAgo = 7
        break
      case 'last-30-days':
        daysAgo = 30
        break
      case 'last-90-days':
        daysAgo = 90
        break
      case 'this-year':
        daysAgo = 365
        break
      default:
        daysAgo = 7
    }

    dateCondition = `created_at >= CURRENT_DATE - INTERVAL '${daysAgo} days'`

    // Revenue over time (daily aggregation)
    const revenueOverTimeResult = await query(`
      SELECT 
        DATE(created_at) as date,
        SUM(COALESCE(amount, 0)) as revenue,
        COUNT(*) as count
      FROM payments
      WHERE ${dateCondition} AND status = 'completed'
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `)

    // Band usage distribution
    const bandUsageResult = await query(`
      SELECT 
        COALESCE(band_type, 'Basic') as band,
        COUNT(*) as count,
        SUM(COALESCE(amount, 0)) as revenue
      FROM payments
      WHERE ${dateCondition}
      GROUP BY band_type
      ORDER BY count DESC
    `)

    // Monthly revenue trend (last 12 months)
    const monthlyRevenueResult = await query(`
      SELECT 
        TO_CHAR(created_at, 'Mon') as month,
        EXTRACT(YEAR FROM created_at) as year,
        SUM(COALESCE(amount, 0)) as value
      FROM payments
      WHERE created_at >= CURRENT_DATE - INTERVAL '12 months' AND status = 'completed'
      GROUP BY TO_CHAR(created_at, 'Mon'), EXTRACT(MONTH FROM created_at), EXTRACT(YEAR FROM created_at)
      ORDER BY EXTRACT(YEAR FROM created_at), EXTRACT(MONTH FROM created_at)
      LIMIT 12
    `)

    // Payment methods distribution
    const paymentMethodsResult = await query(`
      SELECT 
        COALESCE(payment_method, 'card') as method,
        COUNT(*) as count,
        SUM(COALESCE(amount, 0)) as revenue
      FROM payments
      WHERE ${dateCondition}
      GROUP BY payment_method
    `)

    // Branch performance
    const branchPerformanceResult = await query(`
      SELECT 
        b.name as branch,
        COUNT(p.id) as payments,
        COALESCE(SUM(COALESCE(p.amount, 0)), 0) as revenue
      FROM branches b
      LEFT JOIN payments p ON p.branch_name = b.name
      WHERE b.status = 'active' AND (p.created_at IS NULL OR p.created_at >= CURRENT_DATE - INTERVAL '${daysAgo} days')
      GROUP BY b.name
      ORDER BY revenue DESC
      LIMIT 10
    `)

    // Top customers
    const topCustomersResult = await query(`
      SELECT 
        customer_name as name,
        COUNT(*) as transactions,
        SUM(COALESCE(amount, 0)) as total_spent
      FROM payments
      WHERE ${dateCondition}
      GROUP BY customer_name
      ORDER BY total_spent DESC
      LIMIT 10
    `)

    // Payment status distribution (excluding failed payments)
    const statusDistributionResult = await query(`
      SELECT 
        status,
        COUNT(*) as count,
        SUM(COALESCE(amount, 0)) as revenue
      FROM payments
      WHERE ${dateCondition} AND status != 'failed'
      GROUP BY status
    `)

    const reports = {
      revenueOverTime: revenueOverTimeResult.rows.map(row => ({
        date: row.date,
        revenue: parseFloat(row.revenue || 0),
        count: parseInt(row.count || 0)
      })),
      bandUsage: bandUsageResult.rows.map(row => ({
        name: row.band,
        value: parseInt(row.count || 0),
        revenue: parseFloat(row.revenue || 0)
      })),
      monthlyRevenue: monthlyRevenueResult.rows.map(row => ({
        month: row.month,
        value: parseFloat(row.value || 0)
      })),
      paymentMethods: paymentMethodsResult.rows.map(row => ({
        method: row.method,
        count: parseInt(row.count || 0),
        revenue: parseFloat(row.revenue || 0)
      })),
      branchPerformance: branchPerformanceResult.rows.map(row => ({
        branch: row.branch,
        payments: parseInt(row.payments || 0),
        revenue: parseFloat(row.revenue || 0)
      })),
      topCustomers: topCustomersResult.rows.map(row => ({
        name: row.name,
        transactions: parseInt(row.transactions || 0),
        totalSpent: parseFloat(row.total_spent || 0)
      })),
      statusDistribution: statusDistributionResult.rows.map(row => ({
        status: row.status,
        count: parseInt(row.count || 0),
        revenue: parseFloat(row.revenue || 0)
      }))
    }

    return NextResponse.json({
      success: true,
      data: reports,
      timeRange
    })
  } catch (error: any) {
    console.warn('Database not available, returning sample reports:', error?.message || 'Unknown error')

    // Return sample data when database is not available
    const sampleReports = {
      revenueOverTime: [
        { date: '2024-10-08', revenue: 15000, count: 23 },
        { date: '2024-10-09', revenue: 18000, count: 28 },
        { date: '2024-10-10', revenue: 16500, count: 25 },
        { date: '2024-10-11', revenue: 20000, count: 32 },
        { date: '2024-10-12', revenue: 19000, count: 30 },
        { date: '2024-10-13', revenue: 22000, count: 35 },
        { date: '2024-10-14', revenue: 25000, count: 40 }
      ],
      bandUsage: [
        { name: 'Premium Band', value: 125, revenue: 37500 },
        { name: 'Standard Band', value: 98, revenue: 29400 },
        { name: 'Basic Band', value: 87, revenue: 26100 },
        { name: 'Economy Band', value: 76, revenue: 22800 },
        { name: 'Express Band', value: 65, revenue: 19500 },
        { name: 'VIP Band', value: 54, revenue: 16200 },
        { name: 'Corporate Band', value: 43, revenue: 12900 },
        { name: 'Student Band', value: 32, revenue: 9600 },
        { name: 'Senior Band', value: 28, revenue: 8400 },
        { name: 'Family Band', value: 24, revenue: 7200 }
      ],
      monthlyRevenue: [
        { month: 'Jan', value: 180000 },
        { month: 'Feb', value: 185000 },
        { month: 'Mar', value: 188000 },
        { month: 'Apr', value: 192000 },
        { month: 'May', value: 195000 },
        { month: 'Jun', value: 198000 },
        { month: 'Jul', value: 205000 },
        { month: 'Aug', value: 210000 },
        { month: 'Sep', value: 215000 },
        { month: 'Oct', value: 220000 }
      ],
      paymentMethods: [
        { method: 'card', count: 156, revenue: 85000 },
        { method: 'cash', count: 89, revenue: 45000 },
        { method: 'bank_transfer', count: 45, revenue: 55000 }
      ],
      branchPerformance: [
        { branch: 'Dubai Marina', payments: 125, revenue: 65000 },
        { branch: 'Business Bay', payments: 98, revenue: 52000 },
        { branch: 'Downtown Dubai', payments: 87, revenue: 48000 },
        { branch: 'JBR', payments: 76, revenue: 42000 },
        { branch: 'Palm Jumeirah', payments: 65, revenue: 38000 }
      ],
      topCustomers: [
        { name: 'Ahmed Al-Mansoori', transactions: 15, totalSpent: 8500 },
        { name: 'Sarah Johnson', transactions: 12, totalSpent: 7200 },
        { name: 'Mohammed Ali', transactions: 10, totalSpent: 6800 },
        { name: 'Fatima Hassan', transactions: 9, totalSpent: 5900 },
        { name: 'John Smith', transactions: 8, totalSpent: 5400 }
      ],
      statusDistribution: [
        { status: 'completed', count: 245, revenue: 165000 },
        { status: 'pending', count: 32, revenue: 18000 },
        { status: 'failed', count: 8, revenue: 0 }
      ]
    }

    return NextResponse.json({
      success: true,
      data: sampleReports,
      timeRange: request.nextUrl.searchParams.get('timeRange') || 'last-7-days',
      note: 'Using sample data - database not available'
    })
  }
}

