"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  CheckCircle, 
  XCircle, 
  CreditCard,
  Smartphone,
  Building,
  DollarSign,
  Activity,
  AlertTriangle
} from "lucide-react"
import { usePaymentHistoryStats, PaymentHistoryFilters } from "@/lib/hooks/use-payment-history"
import { TableSkeleton } from "@/components/ui/spinner"
import { NoDataEmptyState, ErrorEmptyState } from "@/components/ui/empty-state"

interface PaymentHistoryStatsProps {
  filters?: PaymentHistoryFilters
  showCharts?: boolean
}

export function PaymentHistoryStats({ 
  filters = {}, 
  showCharts = true 
}: PaymentHistoryStatsProps) {
  const { data: stats, isLoading, error, refetch } = usePaymentHistoryStats(filters)

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Payment Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ErrorEmptyState 
            title="Failed to load payment statistics"
            description={error instanceof Error ? error.message : 'Unable to load payment statistics'}
            action={{
              label: "Try Again",
              onClick: () => refetch()
            }}
          />
        </CardContent>
      </Card>
    )
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <TableSkeleton />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!stats) {
    return (
      <Card>
        <CardContent className="p-6">
          <NoDataEmptyState 
            title="No statistics available"
            description="No payment history data found for the selected filters"
          />
        </CardContent>
      </Card>
    )
  }

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
      case 'success':
      case 'paid':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />
      case 'failed':
      case 'error':
        return <XCircle className="w-4 h-4 text-red-500" />
      default:
        return <AlertTriangle className="w-4 h-4 text-gray-500" />
    }
  }

  const getPaymentMethodIcon = (method: string) => {
    switch (method.toLowerCase()) {
      case 'card':
      case 'credit_card':
        return <CreditCard className="w-4 h-4" />
      case 'apple_pay':
      case 'google_pay':
        return <Smartphone className="w-4 h-4" />
      case 'bank_transfer':
        return <Building className="w-4 h-4" />
      default:
        return <CreditCard className="w-4 h-4" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Entries</p>
                <p className="text-2xl font-bold">{stats.totalEntries}</p>
              </div>
              <Activity className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Amount</p>
                <p className="text-2xl font-bold">{stats.totalAmount.toLocaleString()} AED</p>
              </div>
              <DollarSign className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Processing Time</p>
                <p className="text-2xl font-bold">
                  {stats.averageProcessingTime > 0 ? `${Math.round(stats.averageProcessingTime)}ms` : 'N/A'}
                </p>
              </div>
              <Clock className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Failure Rate</p>
                <p className="text-2xl font-bold">{stats.failureRate.toFixed(1)}%</p>
              </div>
              <XCircle className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Status Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            Status Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(stats.statusBreakdown).map(([status, count]) => (
              <div key={status} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getStatusIcon(status)}
                  <span className="font-medium capitalize">{status.replace('_', ' ')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{count as number}</Badge>
                  <span className="text-sm text-muted-foreground">
                    ({(((count as number) / stats.totalEntries) * 100).toFixed(1)}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Payment Method Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Payment Method Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(stats.paymentMethodBreakdown).map(([method, count]) => (
              <div key={method} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getPaymentMethodIcon(method)}
                  <span className="font-medium capitalize">{method.replace('_', ' ')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{count as number}</Badge>
                  <span className="text-sm text-muted-foreground">
                    ({(((count as number) / stats.totalEntries) * 100).toFixed(1)}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Gateway Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="w-5 h-5" />
            Gateway Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(stats.gatewayBreakdown).map(([gateway, count]) => (
              <div key={gateway} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Building className="w-4 h-4" />
                  <span className="font-medium">{gateway}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{count as number}</Badge>
                  <span className="text-sm text-muted-foreground">
                    ({(((count as number) / stats.totalEntries) * 100).toFixed(1)}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Performance Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total Retries</span>
                <span className="font-semibold">{stats.totalRetries}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Average Processing Time</span>
                <span className="font-semibold">
                  {stats.averageProcessingTime > 0 ? `${Math.round(stats.averageProcessingTime)}ms` : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Success Rate</span>
                <span className="font-semibold text-green-600">
                  {(100 - stats.failureRate).toFixed(1)}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quality Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total Transactions</span>
                <span className="font-semibold">{stats.totalEntries}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total Volume</span>
                <span className="font-semibold">{stats.totalAmount.toLocaleString()} AED</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Average Transaction</span>
                <span className="font-semibold">
                  {stats.totalEntries > 0 ? (stats.totalAmount / stats.totalEntries).toFixed(2) : '0'} AED
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
