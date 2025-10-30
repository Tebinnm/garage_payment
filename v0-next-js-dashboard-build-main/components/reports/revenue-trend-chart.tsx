"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart, ReferenceLine } from "recharts"
import { useRevenueOverTime } from "@/lib/hooks/use-reports"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState, useMemo } from "react"
import { TrendingUp, TrendingDown, BarChart3, CalendarDays } from "lucide-react"

export function RevenueTrendChart() {
  const [timeRange, setTimeRange] = useState('last-7-days')
  const { data: revenueData, isLoading, error } = useRevenueOverTime(timeRange)

  const stats = useMemo(() => {
    if (!revenueData || revenueData.length === 0) {
      return { total: 0, average: 0, peak: 0, trend: 'stable' }
    }
    
    const total = revenueData.reduce((sum, item) => sum + item.revenue, 0)
    const average = total / revenueData.length
    const peak = Math.max(...revenueData.map(item => item.revenue))
    
    // Calculate trend
    const firstHalf = revenueData.slice(0, Math.floor(revenueData.length / 2))
    const secondHalf = revenueData.slice(Math.floor(revenueData.length / 2))
    const firstAvg = firstHalf.reduce((sum, item) => sum + item.revenue, 0) / firstHalf.length
    const secondAvg = secondHalf.reduce((sum, item) => sum + item.revenue, 0) / secondHalf.length
    const trend = secondAvg > firstAvg * 1.05 ? 'up' : secondAvg < firstAvg * 0.95 ? 'down' : 'stable'

    return { total, average, peak, trend }
  }, [revenueData])

  if (isLoading) {
    return (
      <Card className="overflow-hidden">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-5 bg-muted rounded w-40 animate-pulse"></div>
              <div className="h-4 bg-muted rounded w-56 animate-pulse"></div>
            </div>
            <div className="h-10 w-40 bg-muted rounded animate-pulse"></div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[340px] bg-muted/30 rounded-lg animate-pulse"></div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-muted-foreground" />
            Revenue Trend
          </CardTitle>
          <p className="text-lg text-muted-foreground">Daily revenue over time</p>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground text-lg py-8">
            Failed to load revenue trend data
          </div>
        </CardContent>
      </Card>
    )
  }

  // Format data for chart with readable dates
  const chartData = revenueData.map(item => ({
    ...item,
    displayDate: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }))

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-card border border-border rounded-lg shadow-lg p-3 min-w-[200px]">
          <p className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
            <CalendarDays className="w-4 h-4" />
            {data.displayDate}
          </p>
          <div className="space-y-1">
            <p className="text-xl font-bold text-primary">
              {data.revenue.toLocaleString()} AED
            </p>
            <p className="text-sm text-muted-foreground">
              {data.count} transactions
            </p>
            <p className="text-sm font-medium text-foreground">
              Avg: {(data.revenue / data.count).toLocaleString()} AED/txn
            </p>
          </div>
        </div>
      )
    }
    return null
  }

  return (
    <Card className="group hover:shadow-lg transition-all duration-300">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1 flex-1">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              Revenue Trend Analysis
            </CardTitle>
            <p className="text-lg text-muted-foreground">Daily revenue performance</p>
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-2">
                <div className={`p-2 rounded-lg ${
                  stats.trend === 'up' ? 'bg-primary/10' : 
                  stats.trend === 'down' ? 'bg-red-500/10' : 
                  'bg-muted'
                }`}>
                  {stats.trend === 'up' ? (
                    <TrendingUp className="w-4 h-4 text-primary" />
                  ) : stats.trend === 'down' ? (
                    <TrendingDown className="w-4 h-4 text-red-500" />
                  ) : (
                    <BarChart3 className="w-4 h-4 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total</p>
                  <p className="text-lg font-bold">{stats.total.toLocaleString()} AED</p>
                </div>
              </div>
              <div className="h-10 w-px bg-border" />
              <div>
                <p className="text-sm text-muted-foreground">Daily Avg</p>
                <p className="text-lg font-bold text-primary">{stats.average.toLocaleString()} AED</p>
              </div>
            </div>
          </div>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last-7-days">Last 7 Days</SelectItem>
              <SelectItem value="last-30-days">Last 30 Days</SelectItem>
              <SelectItem value="last-90-days">Last 90 Days</SelectItem>
              <SelectItem value="this-year">This Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={340}>
          <AreaChart data={chartData} margin={{ top: 10, right: 30, left: -10, bottom: 20 }}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(155, 70%, 45%)" stopOpacity={0.4}/>
                <stop offset="50%" stopColor="hsl(180, 65%, 50%)" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="hsl(240, 60%, 55%)" stopOpacity={0.05}/>
              </linearGradient>
            </defs>
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="hsl(var(--border))" 
              strokeOpacity={0.3}
              vertical={false}
            />
            <XAxis 
              dataKey="displayDate" 
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              stroke="hsl(var(--border))"
              tickLine={false}
              angle={-45}
              textAnchor="end"
              height={70}
            />
            <YAxis 
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
              stroke="hsl(var(--border))"
              tickLine={false}
              tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 1, strokeDasharray: '5 5' }} />
            <ReferenceLine 
              y={stats.average} 
              stroke="hsl(var(--muted-foreground))" 
              strokeDasharray="3 3" 
              label={{ value: 'Average', position: 'right', fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="hsl(155, 70%, 45%)"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorRevenue)"
              dot={{ fill: "hsl(155, 70%, 45%)", r: 3, strokeWidth: 2, stroke: "hsl(var(--card))" }}
              activeDot={{ 
                r: 5, 
                fill: "hsl(155, 70%, 45%)", 
                strokeWidth: 3, 
                stroke: "hsl(var(--card))",
                style: { filter: 'drop-shadow(0 0 6px hsl(155, 70%, 45%))' }
              }}
              animationDuration={1500}
              animationEasing="ease-in-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

