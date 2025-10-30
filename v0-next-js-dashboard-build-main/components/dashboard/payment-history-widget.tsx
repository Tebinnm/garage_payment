"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  History, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  XCircle,
  ArrowRight,
  RefreshCw
} from "lucide-react"
import { formatDate } from "@/lib/date-utils"
import { useRecentPaymentHistory } from "@/lib/hooks/use-payment-history"
import { TableSkeleton } from "@/components/ui/spinner"
import { NoDataEmptyState, ErrorEmptyState } from "@/components/ui/empty-state"
import Link from "next/link"

export function PaymentHistoryWidget() {
  const { data, isLoading, error, refetch } = useRecentPaymentHistory(5)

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
        return <Clock className="w-4 h-4 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
      case 'success':
      case 'paid':
        return <Badge variant="success" className="text-xs">Completed</Badge>
      case 'pending':
        return <Badge variant="warning" className="text-xs">Pending</Badge>
      case 'failed':
      case 'error':
        return <Badge variant="destructive" className="text-xs">Failed</Badge>
      default:
        return <Badge variant="secondary" className="text-xs">{status}</Badge>
    }
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5" />
            Recent Payment History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ErrorEmptyState 
            title="Failed to load payment history"
            description={error instanceof Error ? error.message : 'Unable to load recent payment history'}
            action={{
              label: "Try Again",
              onClick: () => refetch()
            }}
          />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300 hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 border-0 bg-gradient-to-br from-card to-card/50 backdrop-blur-sm">
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <CardTitle className="text-lg sm:text-xl font-semibold tracking-tight flex items-center gap-2">
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <History className="w-4 h-4 text-primary" />
              </div>
              Recent Payment History
            </CardTitle>
            <p className="text-sm text-muted-foreground">Latest payment transactions and status updates</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isLoading}
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/payment-history">
                View All
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <TableSkeleton />
        ) : !data?.data || data.data.length === 0 ? (
          <NoDataEmptyState 
            title="No recent payments"
            description="No payment history found"
            action={{
              label: "View All Payments",
              onClick: () => window.location.href = '/payment-history'
            }}
          />
        ) : (
          <div className="space-y-4">
            {data.data.map((entry, index) => (
              <div key={entry.id} className="flex items-center justify-between p-3 rounded-lg border bg-card/50 hover:bg-card/80 transition-colors">
                <div className="flex items-center gap-3">
                  {getStatusIcon(entry.currentStatus)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">#{entry.paymentId}</span>
                      {getStatusBadge(entry.currentStatus)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {entry.customerName} • {entry.paymentMethod.replace('_', ' ')}
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="font-semibold text-sm">
                    {entry.amount.toLocaleString()} {entry.currency}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatDate(entry.createdAt)}
                  </div>
                </div>
              </div>
            ))}

            {/* Summary Stats */}
            <div className="mt-4 pt-4 border-t">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-lg font-semibold text-green-600">
                    {data.data.filter(entry => entry.currentStatus === 'completed').length}
                  </div>
                  <div className="text-xs text-muted-foreground">Completed</div>
                </div>
                <div>
                  <div className="text-lg font-semibold text-yellow-600">
                    {data.data.filter(entry => entry.currentStatus === 'pending').length}
                  </div>
                  <div className="text-xs text-muted-foreground">Pending</div>
                </div>
                <div>
                  <div className="text-lg font-semibold text-red-600">
                    {data.data.filter(entry => entry.currentStatus === 'failed').length}
                  </div>
                  <div className="text-xs text-muted-foreground">Failed</div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  Total Volume: {data.data.reduce((sum, entry) => sum + entry.amount, 0).toLocaleString()} AED
                </div>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/payment-history" className="text-primary hover:text-primary/80">
                    View Full History
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
