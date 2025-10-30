"use client"

import { FileText, CheckCircle, XCircle, DollarSign, Clock } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { TrendingUp } from "lucide-react"
import { useInvoices } from "@/lib/hooks/use-invoices"
import { useMemo } from "react"

export function InvoicesStats() {
  const { data: invoices = [], isLoading: loading, error } = useInvoices()

  // Calculate statistics from invoices
  const stats = useMemo(() => {
    const totalInvoices = invoices.length
    const paidInvoices = invoices.filter(inv => inv.status === 'paid').length
    const pendingInvoices = invoices.filter(inv => inv.status === 'pending').length
    const overdueInvoices = invoices.filter(inv => inv.status === 'overdue').length
    const totalRevenue = invoices.reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0)
    const paidRevenue = invoices
      .filter(inv => inv.status === 'paid')
      .reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0)
    const unpaidInvoices = pendingInvoices + overdueInvoices
    const unpaidRevenue = invoices
      .filter(inv => inv.status === 'pending' || inv.status === 'overdue')
      .reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0)

    return {
      totalInvoices,
      paidInvoices,
      unpaidInvoices,
      overdueInvoices,
      totalRevenue,
      paidRevenue,
      unpaidRevenue,
    }
  }, [invoices])

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card 
            key={i}
            className="animate-in fade-in duration-300 overflow-hidden"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <CardContent className="p-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="h-4 bg-muted rounded w-24 animate-pulse"></div>
                  <div className="w-10 h-10 bg-muted rounded-lg animate-pulse"></div>
                </div>
                <div className="h-8 bg-muted rounded w-32 animate-pulse"></div>
                <div className="h-4 bg-muted rounded w-20 animate-pulse"></div>
              </div>
              <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-primary/5 to-transparent"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-center text-muted-foreground">
              Failed to load invoice stats
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const statsData = [
    {
      title: "Total Invoices",
      value: stats.totalInvoices.toLocaleString(),
      subtitle: `${stats.paidInvoices} paid, ${stats.unpaidInvoices} unpaid`,
      icon: FileText,
      color: "blue",
    },
    {
      title: "Paid Invoices", 
      value: stats.paidInvoices.toLocaleString(),
      subtitle: `AED ${stats.paidRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} collected`,
      icon: CheckCircle,
      color: "green",
    },
    {
      title: "Unpaid Invoices",
      value: stats.unpaidInvoices.toLocaleString(),
      subtitle: `AED ${stats.unpaidRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} pending`,
      icon: XCircle,
      color: "red",
    },
    {
      title: "Total Revenue",
      value: `AED ${stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtitle: `From ${stats.totalInvoices} invoices`,
      icon: DollarSign,
      color: "primary",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {statsData.map((stat, index) => (
        <Card 
          key={stat.title}
          className="group hover:shadow-lg hover:shadow-primary/5 transition-all duration-500 hover:-translate-y-1 cursor-pointer animate-in fade-in slide-in-from-bottom-2"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">{stat.title}</span>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 ${
                stat.color === 'green' ? 'bg-primary/10' :
                stat.color === 'red' ? 'bg-red-500/10' :
                stat.color === 'blue' ? 'bg-primary/5' :
                'bg-primary/10'
              }`}>
                <stat.icon className={`w-5 h-5 ${
                  stat.color === 'green' ? 'text-primary' :
                  stat.color === 'red' ? 'text-red-500' :
                  stat.color === 'blue' ? 'text-primary/70' :
                  'text-primary'
                }`} />
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-3xl font-bold tracking-tight group-hover:text-primary transition-colors duration-300">{stat.value}</div>
              <div className="text-lg text-muted-foreground">
                {stat.subtitle}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

