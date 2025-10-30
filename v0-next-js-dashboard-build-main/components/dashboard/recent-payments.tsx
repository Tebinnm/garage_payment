"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, DollarSign } from "lucide-react"
import { formatDate } from "@/lib/date-utils"
import { EditPaymentModal } from "@/components/modals/edit-payment-modal"
import { usePayments } from "@/lib/hooks/use-payments"
import { TableSkeleton } from "@/components/ui/spinner"
import { NoDataEmptyState, ErrorEmptyState } from "@/components/ui/empty-state"

interface Payment {
  id: number
  customerName: string
  amount: number
  bandType: string
  branch: string
  status: string
  date: string
}

export function RecentPayments() {
  const { data: payments = [], isLoading: loading, error, refetch } = usePayments(6)
  const [addPaymentOpen, setAddPaymentOpen] = useState(false)

  // Listen for payment success events
  useEffect(() => {
    const handlePaymentSuccess = () => {
      console.log('Payment success event received, refreshing payments...')
      refetch()
    }

    window.addEventListener('paymentSuccess', handlePaymentSuccess)
    
    return () => {
      window.removeEventListener('paymentSuccess', handlePaymentSuccess)
    }
  }, [refetch])

  const handleAddPayment = () => {
    setAddPaymentOpen(true)
  }

  const handlePaymentUpdated = () => {
    // React Query will automatically refetch after mutation
    setAddPaymentOpen(false)
    // Also manually refetch to ensure we get the latest data
    refetch()
  }

  const handleCloseModal = () => {
    setAddPaymentOpen(false)
  }

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
      case 'paid':
        return <Badge variant="success">Paid</Badge>
      case 'pending':
        return <Badge variant="warning">Pending</Badge>
      case 'failed':
      case 'overdue':
        return <Badge variant="destructive">Overdue</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Recent Payments</CardTitle>
        </CardHeader>
        <CardContent>
          <TableSkeleton rows={3} />
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Recent Payments</CardTitle>
        </CardHeader>
        <CardContent>
          <ErrorEmptyState 
            title="Failed to load payments"
            description={error instanceof Error ? error.message : 'Unable to load recent payments'}
            action={{
              label: "Try Again",
              onClick: () => window.location.reload()
            }}
          />
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200 hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 border-0 bg-gradient-to-br from-card to-card/50 backdrop-blur-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <CardTitle className="text-lg sm:text-xl font-semibold tracking-tight flex items-center gap-2">
                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-4 h-4 text-primary" />
                </div>
                Recent Payments
              </CardTitle>
              <p className="text-sm text-muted-foreground">Latest transaction activity</p>
            </div>
            <Button 
              onClick={handleAddPayment} 
              size="sm"
              className="btn-enhanced w-full sm:w-auto bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-primary/25 transition-all duration-300"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Payment
            </Button>
          </div>
        </CardHeader>
        <CardContent>
        <div className="space-y-3">
          {payments.length === 0 ? (
            <NoDataEmptyState 
              title="No recent payments"
              description="Payments will appear here once they are processed."
              action={{
                label: "Add Payment",
                onClick: handleAddPayment
              }}
            />
          ) : (
            payments.map((payment, index) => (
              <div 
                key={payment.id} 
                className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:p-5 border border-border/50 rounded-2xl hover:bg-gradient-to-r hover:from-primary/5 hover:to-transparent hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10 transition-all duration-500 hover:-translate-y-1 cursor-pointer animate-in fade-in slide-in-from-bottom-2 duration-700 bg-gradient-to-r from-card/50 to-transparent"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex-1 mb-4 sm:mb-0">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-lg border border-primary/20">
                      <DollarSign className="w-6 h-6 sm:w-7 sm:h-7 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-base sm:text-lg text-foreground group-hover:text-primary transition-colors duration-300 truncate">
                        {payment.customerName}
                      </p>
                      <p className="text-sm text-muted-foreground truncate mt-1">
                        {payment.branch} • {payment.bandType}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        {getStatusBadge(payment.status)}
                        <span className="text-xs text-muted-foreground/70">
                          {formatDate(payment.date)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-3 sm:gap-2">
                  <div className="text-right">
                    <p className="font-bold text-xl sm:text-2xl group-hover:scale-105 transition-transform duration-300 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                      {payment.amount.toLocaleString()} AED
                    </p>
                    <p className="text-xs text-muted-foreground/60 mt-1">
                      Transaction #{payment.id}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        </CardContent>
      </Card>

      {addPaymentOpen && (
        <EditPaymentModal
          payment={null}
          onClose={handleCloseModal}
          onPaymentUpdated={handlePaymentUpdated}
          isAddMode={true}
        />
      )}
    </>
  )
}
