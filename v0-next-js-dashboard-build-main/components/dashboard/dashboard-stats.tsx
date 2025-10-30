"use client"

import { Users, Building2, DollarSign, Settings } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { TrendingUp } from "lucide-react"
import { useStats } from "@/lib/hooks/use-stats"
import { CardSkeleton } from "@/components/ui/spinner"
import { ErrorEmptyState } from "@/components/ui/empty-state"

export function DashboardStats() {
  const { data: stats, isLoading: loading, error } = useStats()

  if (loading) {
    return <CardSkeleton count={4} />
  }

  if (error || !stats) {
    return (
      <ErrorEmptyState 
        title="Failed to load dashboard stats"
        description={error instanceof Error ? error.message : 'Unable to load statistics'}
        action={{
          label: "Try Again",
          onClick: () => window.location.reload()
        }}
      />
    )
  }

  const statsData = [
    {
      title: "Active Users",
      value: stats.activeUsers.value.toLocaleString(),
      change: `+${stats.activeUsers.change}%`,
      icon: Users,
      color: "hsl(220, 70%, 50%)",
      bgColor: "hsl(220, 70%, 50%, 0.1)",
      description: "Registered users",
      trend: stats.activeUsers.change > 0 ? "up" : "down"
    },
    {
      title: "Active Branches", 
      value: stats.totalBranches.active.toString(),
      change: `+${stats.totalBranches.value - stats.totalBranches.active}`,
      icon: Building2,
      color: "hsl(160, 65%, 45%)",
      bgColor: "hsl(160, 65%, 45%, 0.1)",
      description: "Operating locations",
      trend: "up"
    },
    {
      title: "Total Revenue",
      value: `${stats.totalRevenue.value.toLocaleString()} AED`,
      change: `+${stats.totalRevenue.change}%`,
      icon: DollarSign,
      color: "hsl(45, 75%, 55%)",
      bgColor: "hsl(45, 75%, 55%, 0.1)",
      description: "From all payments",
      trend: stats.totalRevenue.change > 0 ? "up" : "down"
    },
    {
      title: "Total Payments",
      value: stats.totalPayments.value.toString(),
      change: `+${stats.totalPayments.change}%`,
      icon: Settings,
      color: "hsl(280, 60%, 50%)",
      bgColor: "hsl(280, 60%, 50%, 0.1)",
      description: "Processed transactions",
      trend: stats.totalPayments.change > 0 ? "up" : "down"
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 grid-spacing">
      {statsData.map((stat, index) => (
        <Card 
          key={stat.title}
          className="group hover:shadow-xl hover:shadow-primary/10 transition-all duration-500 hover:-translate-y-2 cursor-pointer animate-in fade-in slide-in-from-bottom-2 border-0 bg-gradient-to-br from-card to-card/50 backdrop-blur-sm"
          style={{ 
            animationDelay: `${index * 150}ms`,
            background: `linear-gradient(135deg, ${stat.bgColor}, transparent)`
          }}
        >
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors duration-300">
                  {stat.title}
                </h3>
                <p className="text-xs text-muted-foreground/70">{stat.description}</p>
              </div>
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-lg"
                style={{ 
                  backgroundColor: stat.bgColor,
                  border: `1px solid ${stat.color}20`
                }}
              >
                <stat.icon 
                  className="w-6 h-6 transition-colors duration-300" 
                  style={{ color: stat.color }}
                />
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="text-2xl sm:text-3xl font-bold tracking-tight group-hover:scale-105 transition-transform duration-300">
                {stat.value}
              </div>
              
              <div className="flex items-center justify-between">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 ${
                  stat.trend === "up" 
                    ? "bg-primary/10 text-primary group-hover:bg-primary/20" 
                    : "bg-red-500/10 text-red-500 group-hover:bg-red-500/20"
                }`}>
                  <TrendingUp className={`w-3 h-3 transition-transform duration-300 ${
                    stat.trend === "down" ? "rotate-180" : ""
                  }`} />
                  <span>{stat.change}</span>
                </div>
                
                <div className="text-xs text-muted-foreground/60 group-hover:text-muted-foreground transition-colors">
                  vs last month
                </div>
              </div>
            </div>
            
            {/* Subtle gradient overlay */}
            <div 
              className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
              style={{
                background: `linear-gradient(135deg, ${stat.color}05, transparent)`
              }}
            />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
