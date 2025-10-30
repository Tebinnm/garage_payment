"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"
import { useBandUsageData } from "@/lib/hooks/use-reports"
import { useMemo } from "react"
import { Layers, TrendingUp } from "lucide-react"
import { ChartLoadingOverlay } from "@/components/ui/spinner"
import { ErrorEmptyState } from "@/components/ui/empty-state"

// Professional gradient color palette with excellent visual distinction
const COLORS = [
  'hsl(220, 70%, 50%)', // Professional Blue - Premium
  'hsl(160, 65%, 45%)', // Emerald Green - Standard
  'hsl(45, 75%, 55%)',  // Amber Gold - Basic
  'hsl(280, 60%, 50%)', // Deep Purple - Economy
  'hsl(15, 70%, 55%)',  // Coral Orange - Express
  'hsl(300, 65%, 50%)', // Magenta - VIP
  'hsl(200, 60%, 45%)', // Sky Blue - Corporate
  'hsl(120, 50%, 45%)', // Forest Green - Student
  'hsl(30, 60%, 50%)',  // Warm Orange - Senior
  'hsl(260, 55%, 50%)', // Royal Purple - Family
]

export function BandUsageChart() {
  const { data: bandData, isLoading, error } = useBandUsageData('last-30-days')

  const totalUsage = useMemo(() => {
    if (!bandData || bandData.length === 0) return 0
    return bandData.reduce((sum, item) => sum + item.value, 0)
  }, [bandData])

  const topBand = useMemo(() => {
    if (!bandData || bandData.length === 0) return null
    return bandData.reduce((max, item) => item.value > max.value ? item : max, bandData[0])
  }, [bandData])

  const chartStats = useMemo(() => {
    if (!bandData || bandData.length === 0) return null
    
    const sortedData = [...bandData].sort((a, b) => b.value - a.value)
    const topThree = sortedData.slice(0, 3)
    const totalRevenue = bandData.reduce((sum, item) => sum + item.revenue, 0)
    const averageUsage = totalUsage / bandData.length
    
    return {
      topThree,
      totalRevenue,
      averageUsage: Math.round(averageUsage),
      totalBands: bandData.length
    }
  }, [bandData, totalUsage])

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
          <ChartLoadingOverlay message="Loading band usage data..." />
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Layers className="w-5 h-5 text-muted-foreground" />
            Band Usage Distribution
          </CardTitle>
          <p className="text-lg text-muted-foreground">Most popular band configurations</p>
        </CardHeader>
        <CardContent>
          <ErrorEmptyState 
            title="Failed to load band usage data"
            description={error instanceof Error ? error.message : 'Unable to load band usage chart'}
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
      const percentage = totalUsage > 0 ? ((data.value / totalUsage) * 100).toFixed(1) : 0
      const revenuePercentage = chartStats && chartStats.totalRevenue > 0 
        ? ((data.revenue / chartStats.totalRevenue) * 100).toFixed(1) 
        : 0
      const colorIndex = bandData.findIndex(item => item.name === data.name) % COLORS.length
      
      return (
        <div className="bg-card/95 backdrop-blur-sm border border-border rounded-xl shadow-xl p-4 min-w-[260px]">
          <div className="flex items-center gap-3 mb-3">
            <div 
              className="w-5 h-5 rounded-full shadow-sm" 
              style={{ backgroundColor: COLORS[colorIndex] }}
            />
            <p className="text-sm font-semibold text-foreground">{data.name}</p>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Usage</span>
              <span className="text-xl font-bold text-primary">{data.value.toLocaleString()}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Revenue</span>
              <span className="text-sm font-semibold text-foreground">{data.revenue.toLocaleString()} AED</span>
            </div>
            
            <div className="pt-3 border-t border-border/50">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-muted-foreground">Market Share</span>
                <span className="font-bold text-foreground">{percentage}%</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Revenue Share</span>
                <span className="font-medium text-foreground">{revenuePercentage}%</span>
              </div>
            </div>
            
            {/* Visual percentage bar */}
            <div className="w-full bg-muted/30 rounded-full h-2 mt-3">
              <div 
                className="h-2 rounded-full transition-all duration-300"
                style={{ 
                  width: `${percentage}%`,
                  backgroundColor: COLORS[colorIndex]
                }}
              />
            </div>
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
          <div className="space-y-2">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Layers className="w-5 h-5 text-primary" />
              Band Usage Distribution
            </CardTitle>
            <p className="text-lg text-muted-foreground">Last 30 days performance analysis</p>
            
            {chartStats && (
              <div className="grid grid-cols-2 gap-4 mt-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-primary">
                    <TrendingUp className="w-4 h-4" />
                    <span>Top: <strong>{chartStats.topThree[0]?.name}</strong></span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {chartStats.topThree[0]?.value} transactions • {chartStats.topThree[0]?.revenue.toLocaleString()} AED
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-sm font-medium text-foreground">
                    Total Revenue: <span className="text-primary font-bold">{chartStats.totalRevenue.toLocaleString()} AED</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {chartStats.totalBands} bands • Avg: {chartStats.averageUsage} uses
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="bg-gradient-to-br from-primary/10 to-primary/5 p-3 rounded-full border border-primary/20">
            <Layers className="w-6 h-6 text-primary" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Top 3 Bands Summary */}
          {chartStats && (
            <div className="grid grid-cols-3 gap-3 p-4 bg-muted/30 rounded-lg border border-border/50">
              {chartStats.topThree.map((band, index) => (
                <div key={`top-band-${index}`} className="text-center space-y-1">
                  <div className="flex items-center justify-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: COLORS[index] }}
                    />
                    <span className="text-sm font-medium text-foreground">{band.name}</span>
                  </div>
                  <div className="text-lg font-bold text-primary">{band.value}</div>
                  <div className="text-xs text-muted-foreground">{band.revenue.toLocaleString()} AED</div>
                </div>
              ))}
            </div>
          )}
          
          {/* Main Chart - Donut Chart */}
          <div className="flex flex-col lg:flex-row gap-6 items-center">
            <div className="w-full lg:w-2/3 relative">
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie
                    data={bandData}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={140}
                    paddingAngle={2}
                    dataKey="value"
                    animationDuration={1500}
                    animationEasing="ease-out"
                  >
                    {bandData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={COLORS[index % COLORS.length]}
                        style={{ 
                          filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.15)) drop-shadow(0 2px 4px rgba(0,0,0,0.1))',
                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                          cursor: 'pointer'
                        }}
                        stroke="hsl(var(--card))"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              
              {/* Center Label */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground">
                    {totalUsage.toLocaleString()}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Total Usage
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {bandData.length} Bands
                  </div>
                </div>
              </div>
            </div>
            
            {/* Legend and Stats */}
            <div className="w-full lg:w-1/3 space-y-4">
              <div className="space-y-3">
                {bandData.slice(0, 5).map((band, index) => (
                  <div key={`band-legend-${index}`} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border/50 hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-4 h-4 rounded-full shadow-sm" 
                        style={{ backgroundColor: COLORS[index] }}
                      />
                      <span className="text-sm font-medium text-foreground">{band.name}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-foreground">{band.value}</div>
                      <div className="text-xs text-muted-foreground">
                        {((band.value / totalUsage) * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>
                ))}
                {bandData.length > 5 && (
                  <div className="text-center text-xs text-muted-foreground py-2">
                    +{bandData.length - 5} more bands
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
