"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp } from "lucide-react"
import { LineChart, Line, XAxis, ResponsiveContainer } from "recharts"
import { useRevenueOverTime, useTopCustomers, useReports } from "@/lib/hooks/use-reports"
import { useMemo } from "react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { CardSkeleton } from "@/components/ui/spinner"

export function ReportsCards() {
  const { data: revenueData, isLoading: revenueLoading } = useRevenueOverTime('last-30-days')
  const { data: topCustomers, isLoading: customersLoading } = useTopCustomers('last-30-days')
  const { data: reportsData, isLoading: statsLoading } = useReports('last-30-days')

  // Calculate revenue statistics
  const revenueStats = useMemo(() => {
    if (!revenueData || revenueData.length === 0) {
      return { total: 0, change: 0 }
    }
    
    const total = revenueData.reduce((sum, item) => sum + item.revenue, 0)
    const firstWeekTotal = revenueData.slice(0, 7).reduce((sum, item) => sum + item.revenue, 0)
    const lastWeekTotal = revenueData.slice(-7).reduce((sum, item) => sum + item.revenue, 0)
    
    const change = firstWeekTotal > 0 
      ? ((lastWeekTotal - firstWeekTotal) / firstWeekTotal) * 100 
      : 0

    return { total, change: parseFloat(change.toFixed(1)) }
  }, [revenueData])

  // Calculate completion rate from status distribution
  const completionRate = useMemo(() => {
    if (!reportsData?.statusDistribution) {
      return { rate: 0, change: 0 }
    }
    
    const total = reportsData.statusDistribution.reduce((sum, item) => sum + item.count, 0)
    const completed = reportsData.statusDistribution.find(item => item.status === 'completed')?.count || 0
    
    const rate = total > 0 ? (completed / total) * 100 : 0
    
    return { rate: parseFloat(rate.toFixed(1)), change: 0 } // Removed hardcoded change value
  }, [reportsData])

  const isLoading = revenueLoading || customersLoading || statsLoading

  if (isLoading) {
    return <CardSkeleton count={3} />
  }

  const reports = [
    {
      title: "Revenue Over Time",
      value: `${revenueStats.total.toLocaleString()} AED`,
      change: `${revenueStats.change >= 0 ? '+' : ''}${revenueStats.change}%`,
      period: "Last 30 Days",
      hasChart: true,
      chartData: revenueData.map(item => ({ value: item.revenue })),
    },
    {
      title: "Top Customers",
      value: topCustomers.length.toString(),
      change: "0%", // Removed hardcoded change value
      period: "Last 30 Days",
      hasChart: false,
      users: topCustomers.slice(0, 5),
    },
    {
      title: "Payment Completion Rate",
      value: `${completionRate.rate}%`,
      change: `${completionRate.change >= 0 ? '+' : ''}${completionRate.change}%`,
      period: "Last 30 Days",
      hasChart: false,
      users: null,
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 grid-spacing">
      {reports.map((report, index) => (
        <Card key={index}>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">{report.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-3xl font-bold">{report.value}</div>
              <div className="flex items-center gap-1 text-lg text-primary mt-1">
                <TrendingUp className="w-3 h-3" />
                <span>
                  {report.period} {report.change}
                </span>
              </div>
            </div>

            {report.hasChart && report.chartData && (
              <ResponsiveContainer width="100%" height={80}>
                <LineChart data={report.chartData}>
                  <defs>
                    {/* Vibrant mini chart gradient: Emerald → Amber → Royal Blue */}
                    <linearGradient id="miniLineGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="hsl(155, 70%, 45%)" stopOpacity={1} />
                      <stop offset="50%" stopColor="hsl(55, 70%, 50%)" stopOpacity={1} />
                      <stop offset="100%" stopColor="hsl(240, 60%, 55%)" stopOpacity={1} />
                    </linearGradient>
                  </defs>
                  <XAxis hide />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="url(#miniLineGradient)" 
                    strokeWidth={2} 
                    dot={false} 
                  />
                </LineChart>
              </ResponsiveContainer>
            )}

            {report.users && Array.isArray(report.users) && (
              <div className="flex gap-2">
                {report.users.map((user, i) => (
                  <Avatar key={i} className="w-12 h-12">
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                      {user.name?.charAt(0)?.toUpperCase() || '?'}
                    </AvatarFallback>
                  </Avatar>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
