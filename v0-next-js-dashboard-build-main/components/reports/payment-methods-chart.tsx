"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"
import { useReports } from "@/lib/hooks/use-reports"
import { useMemo, useState } from "react"
import { CreditCard, Wallet, Building2 } from "lucide-react"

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

export function PaymentMethodsChart() {
  const { data: reportsData, isLoading, error } = useReports('last-30-days')
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const chartData = useMemo(() => {
    if (!reportsData?.paymentMethods) return []
    
    return reportsData.paymentMethods.map(method => ({
      name: method.method.charAt(0).toUpperCase() + method.method.slice(1).replace('_', ' '),
      value: method.count,
      revenue: method.revenue
    }))
  }, [reportsData])

  const totalTransactions = useMemo(() => {
    return chartData.reduce((sum, item) => sum + item.value, 0)
  }, [chartData])

  const mostPopular = useMemo(() => {
    if (chartData.length === 0) return null
    return chartData.reduce((max, item) => item.value > max.value ? item : max, chartData[0])
  }, [chartData])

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

  if (error || chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-muted-foreground" />
            Payment Methods
          </CardTitle>
          <p className="text-lg text-muted-foreground">Distribution by payment type</p>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground text-lg py-8">
            {error ? 'Failed to load payment methods data' : 'No payment data available'}
          </div>
        </CardContent>
      </Card>
    )
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      const percentage = totalTransactions > 0 ? ((data.value / totalTransactions) * 100).toFixed(1) : 0
      return (
        <div className="bg-card border border-border rounded-lg shadow-lg p-3 min-w-[200px]">
          <p className="text-sm font-semibold text-foreground mb-2">{data.name}</p>
          <div className="space-y-1">
            <p className="text-xl font-bold text-primary">
              {data.value.toLocaleString()}
              <span className="text-xs font-normal text-muted-foreground ml-2">transactions</span>
            </p>
            <p className="text-sm text-muted-foreground">
              {percentage}% of total
            </p>
            <p className="text-sm font-medium text-foreground">
              Revenue: {data.revenue.toLocaleString()} AED
            </p>
          </div>
        </div>
      )
    }
    return null
  }

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }: any) => {
    const RADIAN = Math.PI / 180
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5
    const x = cx + radius * Math.cos(-midAngle * RADIAN)
    const y = cy + radius * Math.sin(-midAngle * RADIAN)

    if (percent < 0.05) return null // Hide labels for small slices

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        className="font-semibold text-sm"
        style={{ textShadow: '0 0 3px rgba(0,0,0,0.8)' }}
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    )
  }

  return (
    <Card className="group hover:shadow-lg transition-all duration-300">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-primary" />
              Payment Methods
            </CardTitle>
            <p className="text-lg text-muted-foreground">Distribution by type (Last 30 days)</p>
            {mostPopular && (
              <div className="flex items-center gap-2 text-sm text-primary mt-2">
                <Wallet className="w-4 h-4" />
                <span>Most used: <strong>{mostPopular.name}</strong> ({mostPopular.value} uses)</span>
              </div>
            )}
          </div>
          <div className="bg-primary/10 p-3 rounded-full">
            <CreditCard className="w-6 h-6 text-primary" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={320}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={renderCustomLabel}
              outerRadius={110}
              innerRadius={60}
              fill="#8884d8"
              dataKey="value"
              paddingAngle={2}
              onMouseEnter={(_, index) => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
              animationDuration={1000}
              animationEasing="ease-out"
            >
              {chartData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[index % COLORS.length]}
                  style={{ 
                    filter: activeIndex === index 
                      ? 'brightness(1.15) drop-shadow(0 4px 12px rgba(0,0,0,0.25)) drop-shadow(0 0 8px rgba(0,0,0,0.15))' 
                      : 'drop-shadow(0 3px 6px rgba(0,0,0,0.12)) drop-shadow(0 1px 2px rgba(0,0,0,0.08))',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    cursor: 'pointer'
                  }}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              verticalAlign="bottom" 
              height={36}
              iconType="circle"
              wrapperStyle={{ paddingTop: '20px' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

