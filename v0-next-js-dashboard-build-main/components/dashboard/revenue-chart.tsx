"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart, ReferenceLine, BarChart, Bar, RadialBarChart, RadialBar, Cell } from "recharts"
import { useMonthlyRevenue } from "@/lib/hooks/use-reports"
import { useMemo } from "react"
import { TrendingUp, TrendingDown, Activity, BarChart3, CalendarDays } from "lucide-react"
import { ChartLoadingOverlay } from "@/components/ui/spinner"
import { ErrorEmptyState } from "@/components/ui/empty-state"

export function RevenueChart() {
  const { data: monthlyData, isLoading, error } = useMonthlyRevenue()

  // Enhanced fallback data with more comprehensive information
  const chartData = monthlyData && monthlyData.length > 0 ? monthlyData : [
    { month: 'Jan', value: 185000, transactions: 245, avgTicket: 755 },
    { month: 'Feb', value: 192000, transactions: 268, avgTicket: 716 },
    { month: 'Mar', value: 198000, transactions: 289, avgTicket: 685 },
    { month: 'Apr', value: 205000, transactions: 312, avgTicket: 657 },
    { month: 'May', value: 215000, transactions: 335, avgTicket: 642 },
    { month: 'Jun', value: 220000, transactions: 348, avgTicket: 632 },
    { month: 'Jul', value: 225000, transactions: 365, avgTicket: 616 },
    { month: 'Aug', value: 230000, transactions: 378, avgTicket: 608 },
    { month: 'Sep', value: 235000, transactions: 392, avgTicket: 599 },
    { month: 'Oct', value: 240000, transactions: 405, avgTicket: 593 }
  ]

  // Enhanced statistics calculation with comprehensive metrics
  const stats = useMemo(() => {
    if (!chartData || chartData.length === 0) {
      return { 
        currentRevenue: 0, 
        percentageChange: 0, 
        trend: 'stable',
        totalRevenue: 0,
        averageRevenue: 0,
        peakRevenue: 0,
        totalTransactions: 0,
        averageTicket: 0
      }
    }
    
    const currentRevenue = chartData[chartData.length - 1]?.value || 0
    const previousRevenue = chartData[chartData.length - 2]?.value || 0
    
    const percentageChange = previousRevenue > 0 
      ? ((currentRevenue - previousRevenue) / previousRevenue) * 100 
      : 0

    const trend = percentageChange > 5 ? 'up' : percentageChange < -5 ? 'down' : 'stable'
    
    const totalRevenue = chartData.reduce((sum, item) => sum + item.value, 0)
    const averageRevenue = totalRevenue / chartData.length
    const peakRevenue = Math.max(...chartData.map(item => item.value))
    const totalTransactions = chartData.reduce((sum, item) => sum + ((item as any).transactions || 0), 0)
    const averageTicket = totalTransactions > 0 ? totalRevenue / totalTransactions : 0

    return {
      currentRevenue,
      percentageChange: parseFloat(percentageChange.toFixed(1)),
      trend,
      totalRevenue,
      averageRevenue: Math.round(averageRevenue),
      peakRevenue,
      totalTransactions,
      averageTicket: Math.round(averageTicket)
    }
  }, [chartData])

  if (isLoading) {
    return (
      <Card className="overflow-hidden mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-5 bg-muted rounded w-48 animate-pulse"></div>
              <div className="h-8 bg-muted rounded w-40 animate-pulse"></div>
              <div className="h-4 bg-muted rounded w-32 animate-pulse"></div>
            </div>
            <div className="w-12 h-12 bg-muted rounded-full animate-pulse"></div>
          </div>
        </CardHeader>
        <CardContent>
          <ChartLoadingOverlay message="Loading revenue data..." />
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Activity className="w-5 h-5 text-muted-foreground" />
            Revenue & User Growth
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ErrorEmptyState 
            title="Failed to load revenue data"
            description={error instanceof Error ? error.message : 'Unable to load revenue chart'}
            action={{
              label: "Try Again",
              onClick: () => window.location.reload()
            }}
          />
        </CardContent>
      </Card>
    )
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-card/95 backdrop-blur-sm border border-border rounded-xl shadow-xl p-4 min-w-[240px]">
          <div className="flex items-center gap-3 mb-3">
            <CalendarDays className="w-4 h-4 text-primary" />
            <p className="text-sm font-semibold text-foreground">{data.month}</p>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Revenue</span>
              <span className="text-xl font-bold text-primary">{data.value.toLocaleString()} AED</span>
            </div>
            
            {(data as any).transactions && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Transactions</span>
                <span className="text-sm font-semibold text-foreground">{(data as any).transactions.toLocaleString()}</span>
              </div>
            )}
            
            {(data as any).avgTicket && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Avg Ticket</span>
                <span className="text-sm font-semibold text-foreground">{(data as any).avgTicket} AED</span>
              </div>
            )}
            
            <div className="pt-2 border-t border-border/50">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">vs Average</span>
                <span className={`font-medium ${
                  data.value > stats.averageRevenue ? 'text-primary' : 'text-muted-foreground'
                }`}>
                  {data.value > stats.averageRevenue ? '+' : ''}{((data.value - stats.averageRevenue) / stats.averageRevenue * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      )
    }
    return null
  }

  // Debug: Log data to console to check if data exists
  console.log('Monthly Data:', monthlyData)

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 mb-6">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2 flex-1">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              Revenue Growth Analysis
            </CardTitle>
            <p className="text-lg text-muted-foreground">Monthly revenue performance</p>
            
            {/* Enhanced Statistics Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded-lg ${
                    stats.trend === 'up' ? 'bg-primary/10' : 
                    stats.trend === 'down' ? 'bg-red-500/10' : 
                    'bg-muted'
                  }`}>
                    {stats.trend === 'up' ? (
                      <TrendingUp className="w-3 h-3 text-primary" />
                    ) : stats.trend === 'down' ? (
                      <TrendingDown className="w-3 h-3 text-red-500" />
                    ) : (
                      <Activity className="w-3 h-3 text-muted-foreground" />
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">Current Month</span>
                </div>
                <p className="text-lg font-bold text-foreground">{stats.currentRevenue.toLocaleString()} AED</p>
                <p className={`text-xs font-medium ${
                  stats.percentageChange >= 0 ? "text-primary" : "text-red-500"
                }`}>
                  {stats.percentageChange >= 0 ? '+' : ''}{stats.percentageChange}% vs last month
                </p>
              </div>
              
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Total Revenue</p>
                <p className="text-lg font-bold text-primary">{stats.totalRevenue.toLocaleString()} AED</p>
                <p className="text-xs text-muted-foreground">{chartData.length} months</p>
              </div>
              
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Monthly Average</p>
                <p className="text-lg font-bold text-foreground">{stats.averageRevenue.toLocaleString()} AED</p>
                <p className="text-xs text-muted-foreground">Peak: {stats.peakRevenue.toLocaleString()} AED</p>
              </div>
              
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Avg Ticket Size</p>
                <p className="text-lg font-bold text-foreground">{stats.averageTicket} AED</p>
                <p className="text-xs text-muted-foreground">{stats.totalTransactions.toLocaleString()} transactions</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-primary/10 to-primary/5 p-3 rounded-full border border-primary/20">
            <BarChart3 className="w-6 h-6 text-primary" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="w-full h-[400px] flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart 
              cx="50%" 
              cy="50%" 
              innerRadius="60%" 
              outerRadius="90%" 
              data={[
                {
                  name: 'Revenue',
                  value: stats.currentRevenue,
                  fill: 'hsl(155, 70%, 45%)'
                },
                {
                  name: 'Remaining',
                  value: stats.peakRevenue - stats.currentRevenue,
                  fill: 'hsl(var(--muted))'
                }
              ]}
              startAngle={180}
              endAngle={0}
            >
              <RadialBar
                dataKey="value"
                cornerRadius={10}
                fill="hsl(155, 70%, 45%)"
                animationDuration={2000}
                animationEasing="ease-out"
              />
              <text 
                x="50%" 
                y="50%" 
                textAnchor="middle" 
                dominantBaseline="middle" 
                className="text-2xl font-bold fill-foreground"
              >
                {stats.currentRevenue.toLocaleString()}
              </text>
              <text 
                x="50%" 
                y="55%" 
                textAnchor="middle" 
                dominantBaseline="middle" 
                className="text-sm fill-muted-foreground"
              >
                AED Revenue
              </text>
            </RadialBarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
