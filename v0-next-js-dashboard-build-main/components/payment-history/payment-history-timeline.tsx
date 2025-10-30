"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  CreditCard,
  Smartphone,
  Building,
  RefreshCw,
  History
} from "lucide-react"
import { formatDate } from "@/lib/date-utils"
import { usePaymentHistoryDetail } from "@/lib/hooks/use-payment-history"
import { TableSkeleton } from "@/components/ui/spinner"
import { NoDataEmptyState, ErrorEmptyState } from "@/components/ui/empty-state"

interface PaymentHistoryTimelineProps {
  paymentId: number
  showPaymentDetails?: boolean
}

export function PaymentHistoryTimeline({ 
  paymentId, 
  showPaymentDetails = true 
}: PaymentHistoryTimelineProps) {
  const { data, isLoading, error, refetch } = usePaymentHistoryDetail(paymentId)

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
      case 'success':
      case 'paid':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />
      case 'failed':
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />
      default:
        return <AlertCircle className="w-5 h-5 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
      case 'success':
      case 'paid':
        return 'bg-green-500'
      case 'pending':
        return 'bg-yellow-500'
      case 'failed':
      case 'error':
        return 'bg-red-500'
      default:
        return 'bg-gray-500'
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

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5" />
            Payment History Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ErrorEmptyState 
            title="Failed to load payment history"
            description={error instanceof Error ? error.message : 'Unable to load payment history timeline'}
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
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5" />
            Payment History Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <TableSkeleton />
        </CardContent>
      </Card>
    )
  }

  if (!data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5" />
            Payment History Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <NoDataEmptyState 
            title="No payment history found"
            description="No history entries found for this payment"
          />
        </CardContent>
      </Card>
    )
  }

  const { payment, history, summary } = data

  return (
    <div className="space-y-6">
      {showPaymentDetails && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Payment Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Payment ID</label>
                <p className="text-lg font-semibold">#{payment.id}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Amount</label>
                <p className="text-lg font-semibold">{payment.amount.toLocaleString()} AED</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Status</label>
                <div className="flex items-center gap-2">
                  {getStatusIcon(payment.currentStatus)}
                  <Badge variant={payment.currentStatus === 'completed' ? 'success' : 'secondary'}>
                    {payment.currentStatus}
                  </Badge>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Method</label>
                <div className="flex items-center gap-2">
                  {getPaymentMethodIcon(payment.paymentMethod)}
                  <span className="capitalize">{payment.paymentMethod.replace('_', ' ')}</span>
                </div>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Customer</label>
                  <p className="text-sm">{payment.customerName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Branch</label>
                  <p className="text-sm">{payment.branchName} - {payment.branchLocation}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Transaction ID</label>
                  <p className="text-sm font-mono">{payment.transactionId}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Created</label>
                  <p className="text-sm">{formatDate(payment.paymentCreatedAt)}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <History className="w-5 h-5" />
              Status Timeline
            </CardTitle>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <RefreshCw className="w-4 h-4" />
              {summary.totalStatusChanges} changes
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <NoDataEmptyState 
              title="No history entries"
              description="No status changes recorded for this payment"
            />
          ) : (
            <div className="space-y-4">
              {history.map((entry, index) => (
                <div key={entry.id} className="relative">
                  {/* Timeline line */}
                  {index < history.length - 1 && (
                    <div className="absolute left-4 top-8 w-0.5 h-8 bg-border" />
                  )}
                  
                  <div className="flex items-start gap-4">
                    {/* Status indicator */}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getStatusColor(entry.currentStatus)}`}>
                      {getStatusIcon(entry.currentStatus)}
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium capitalize">
                            {entry.currentStatus.replace('_', ' ')}
                          </h4>
                          {entry.previousStatus && (
                            <span className="text-sm text-muted-foreground">
                              from {entry.previousStatus}
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {formatDate(entry.createdAt)}
                        </div>
                      </div>
                      
                      {entry.statusChangeReason && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {entry.statusChangeReason}
                        </p>
                      )}
                      
                      <div className="mt-2 flex flex-wrap gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          {getPaymentMethodIcon(entry.paymentMethod)}
                          <span className="capitalize">{entry.paymentMethod.replace('_', ' ')}</span>
                        </div>
                        
                        {entry.gatewayName && (
                          <div>
                            <span className="text-muted-foreground">Gateway: </span>
                            <span>{entry.gatewayName}</span>
                          </div>
                        )}
                        
                        {entry.processingTimeMs && (
                          <div>
                            <span className="text-muted-foreground">Processing: </span>
                            <span>{entry.processingTimeMs}ms</span>
                          </div>
                        )}
                        
                        {entry.retryCount > 0 && (
                          <div>
                            <span className="text-muted-foreground">Retries: </span>
                            <span>{entry.retryCount}</span>
                          </div>
                        )}
                      </div>
                      
                      {entry.gatewayResponseMessage && (
                        <div className="mt-2 p-2 bg-muted rounded text-sm">
                          <span className="font-medium">Gateway Response:</span>
                          <p className="mt-1">{entry.gatewayResponseMessage}</p>
                        </div>
                      )}
                      
                      {entry.failureReason && (
                        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm">
                          <span className="font-medium text-red-800">Failure Reason:</span>
                          <p className="mt-1 text-red-700">{entry.failureReason}</p>
                        </div>
                      )}
                      
                      {entry.errorCode && (
                        <div className="mt-2">
                          <Badge variant="destructive" className="text-xs">
                            Error: {entry.errorCode}
                          </Badge>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Summary Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{summary.totalStatusChanges}</div>
              <div className="text-sm text-muted-foreground">Status Changes</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{summary.totalRetries}</div>
              <div className="text-sm text-muted-foreground">Total Retries</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">
                {summary.totalProcessingTimeMs ? `${summary.totalProcessingTimeMs}ms` : 'N/A'}
              </div>
              <div className="text-sm text-muted-foreground">Processing Time</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{summary.gatewayResponsesCount}</div>
              <div className="text-sm text-muted-foreground">Gateway Responses</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
