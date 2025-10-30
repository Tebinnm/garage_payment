"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid, Cell, LabelList } from "recharts"
import { useBranchPerformance } from "@/lib/hooks/use-reports"
import { useMemo } from "react"
import { Building2, Crown, TrendingUp } from "lucide-react"

// Professional color palette with excellent visual distinction
const COLORS = [
  'hsl(155, 70%, 45%)', // Emerald Green - Primary
  'hsl(240, 60%, 55%)', // Royal Blue - Trust
  'hsl(55, 70%, 50%)',  // Amber Gold - Warmth
  'hsl(290, 65%, 50%)', // Deep Violet - Sophistication
  'hsl(180, 65%, 50%)', // Turquoise - Modern
  'hsl(320, 70%, 55%)', // Magenta - Energy
  'hsl(135, 60%, 45%)', // Jade Green - Growth
  'hsl(75, 65%, 55%)',  // Coral - Warmth
]

export function BranchPerformanceChart() {
  const { data: branchData, isLoading, error } = useBranchPerformance('last-30-days')

  const topBranch = useMemo(() => {
    if (!branchData || branchData.length === 0) return null
    return branchData.reduce((max, item) => item.revenue > max.revenue ? item : max, branchData[0])
  }, [branchData])

  const totalRevenue = useMemo(() => {
    if (!branchData || branchData.length === 0) return 0
    return branchData.reduce((sum, item) => sum + item.revenue, 0)
  }, [branchData])

  if (isLoading) {
    return (
      <Card className="overflow-hidden">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-5 bg-muted rounded w-48 animate-pulse"></div>
              <div className="h-4 bg-muted rounded w-56 animate-pulse"></div>
            </div>
            <div className="w-12 h-12 bg-muted rounded-full animate-pulse"></div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[320px] bg-muted/30 rounded-lg animate-pulse"></div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Building2 className="w-5 h-5 text-muted-foreground" />
            Branch Performance
          </CardTitle>
          <p className="text-lg text-muted-foreground">Revenue by branch location</p>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground text-lg py-8">
            Failed to load branch performance data
          </div>
        </CardContent>
      </Card>
    )
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      const percentage = totalRevenue > 0 ? ((data.revenue / totalRevenue) * 100).toFixed(1) : 0
      return (
        <div className="bg-card border border-border rounded-lg shadow-lg p-3 min-w-[220px]">
          <p className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
            <Building2 className="w-4 h-4" />
            {data.branch}
          </p>
          <div className="space-y-1">
            <p className="text-xl font-bold text-primary">
              {data.revenue.toLocaleString()} AED
            </p>
            <p className="text-sm text-muted-foreground">
              {percentage}% of total revenue
            </p>
            <p className="text-sm font-medium text-foreground">
              {data.payments.toLocaleString()} payments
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
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              Branch Performance
            </CardTitle>
            <p className="text-lg text-muted-foreground">Revenue by location (Last 30 days)</p>
            {topBranch && (
              <div className="flex items-center gap-2 text-sm text-primary mt-2">
                <Crown className="w-4 h-4" />
                <span>Top: <strong>{topBranch.branch}</strong> ({topBranch.revenue.toLocaleString()} AED)</span>
              </div>
            )}
          </div>
          <div className="bg-primary/10 p-3 rounded-full">
            <Building2 className="w-6 h-6 text-primary" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart 
            data={branchData} 
            layout="vertical" 
            margin={{ top: 5, right: 80, left: 5, bottom: 5 }}
          >
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="hsl(var(--border))" 
              strokeOpacity={0.3} 
              horizontal={false}
            />
            <XAxis 
              type="number" 
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
              stroke="hsl(var(--border))"
              tickLine={false}
              tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
            />
            <YAxis 
              dataKey="branch" 
              type="category" 
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
              stroke="hsl(var(--border))"
              tickLine={false}
              width={120}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))', opacity: 0.2 }} />
            <Bar 
              dataKey="revenue" 
              radius={[0, 8, 8, 0]}
              animationDuration={1300}
              animationEasing="ease-in-out"
            >
              {branchData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[index % COLORS.length]}
                  style={{ 
                    filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.15)) drop-shadow(0 1px 2px rgba(0,0,0,0.1))',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    cursor: 'pointer'
                  }}
                />
              ))}
              <LabelList 
                dataKey="revenue" 
                position="right" 
                formatter={(value: number) => `${(value / 1000).toFixed(0)}k`}
                style={{ fontSize: '11px', fontWeight: '600', fill: 'hsl(var(--muted-foreground))' }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

