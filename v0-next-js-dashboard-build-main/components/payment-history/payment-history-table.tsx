"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { 
  History, 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Clock, 
  AlertCircle, 
  CheckCircle, 
  XCircle,
  RefreshCw,
  CreditCard,
  Smartphone,
  Building
} from "lucide-react"
import { formatDate } from "@/lib/date-utils"
// Payment interface defined locally to avoid import issues
interface Payment {
  id: number
  customerName: string
  amount: number
  bandType: string
  branch: string
  paymentMethod: string
  status: string
  date: string
  createdAt?: string
}
import { TableSkeleton } from "@/components/ui/spinner"
import { NoDataEmptyState, ErrorEmptyState } from "@/components/ui/empty-state"

interface PaymentHistoryTableProps {
  payments?: Payment[] // Make optional with default
  searchTerm?: string
  statusFilter?: string
  paymentMethodFilter?: string
  dateRange?: string
  showFilters?: boolean
  showPagination?: boolean
}

export function PaymentHistoryTable({ 
  payments = [], // Add default empty array
  searchTerm: externalSearch = "",
  statusFilter = "all",
  paymentMethodFilter = "all", 
  dateRange = "all",
  showFilters = true, 
  showPagination = true
}: PaymentHistoryTableProps) {
  const [selectedEntry, setSelectedEntry] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState(externalSearch)

  // Filter payments based on search and filters
  const filteredPayments = (payments || [])
    .filter(payment => payment && payment.id) // Remove null/undefined payments
    .filter(payment => {
      // Search filter
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase()
        if (!payment.customerName?.toLowerCase().includes(searchLower) &&
            !payment.id?.toString().includes(searchLower) &&
            !payment.paymentMethod?.toLowerCase().includes(searchLower)) {
          return false
        }
      }

      // Status filter
      if (statusFilter !== "all" && payment.status !== statusFilter) {
        return false
      }

      // Payment method filter
      if (paymentMethodFilter !== "all" && payment.paymentMethod !== paymentMethodFilter) {
        return false
      }

      // Date range filter
      if (dateRange !== "all") {
        const paymentDate = new Date(payment.createdAt || payment.date)
        const now = new Date()
        
        switch (dateRange) {
          case 'today':
            return paymentDate.toDateString() === now.toDateString()
          case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
            return paymentDate >= weekAgo
          case 'month':
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
            return paymentDate >= monthAgo
          case 'year':
            const yearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
            return paymentDate >= yearAgo
          default:
            return true
        }
      }

      return true
    })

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
        return <AlertCircle className="w-4 h-4 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
      case 'success':
      case 'paid':
        return <Badge variant="success">Completed</Badge>
      case 'pending':
        return <Badge variant="warning">Pending</Badge>
      case 'failed':
      case 'error':
        return <Badge variant="destructive">Failed</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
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


  if (payments.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5" />
            Payment History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <NoDataEmptyState 
            title="No payment history found"
            description="No payments have been recorded yet."
          />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5" />
            Payment History
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.reload()}
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>


      <CardContent>
        {filteredPayments.length === 0 ? (
          <NoDataEmptyState 
            title="No payment history found"
            description="No payment history entries match your current filters"
            action={{
              label: "Clear Filters",
              onClick: () => window.location.reload()
            }}
          />
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Payment ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Gateway</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.map((payment,index) => (
                  <TableRow key={payment.id?? index}>
                    <TableCell className="font-medium">
                      #{payment.id}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{payment.customerName || 'Unknown'}</span>
                        <span className="text-sm text-muted-foreground">
                          {payment.branch || 'Unknown Branch'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">
                          AED {(Number(payment.amount) || 0).toLocaleString()}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(payment.status || 'unknown')}
                        {getStatusBadge(payment.status || 'unknown')}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getPaymentMethodIcon(payment.paymentMethod || 'unknown')}
                        <span className="capitalize">{(payment.paymentMethod || 'unknown').replace('_', ' ')}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm">{payment.paymentMethod || 'Unknown'}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm">{formatDate(payment.createdAt || payment.date || new Date())}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(payment.createdAt || payment.date || new Date()).toLocaleTimeString()}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedEntry(payment)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Payment History Details</DialogTitle>
                          </DialogHeader>
                          {selectedEntry ? (
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="text-sm font-medium text-muted-foreground">Payment ID</label>
                                  <p className="text-sm">#{selectedEntry.id}</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium text-muted-foreground">Amount</label>
                                  <p className="text-sm">AED {(Number(selectedEntry.amount) || 0).toLocaleString()}</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium text-muted-foreground">Status</label>
                                  <div className="flex items-center gap-2">
                                    {getStatusIcon(selectedEntry.status || 'unknown')}
                                    {getStatusBadge(selectedEntry.status || 'unknown')}
                                  </div>
                                </div>
                                <div>
                                  <label className="text-sm font-medium text-muted-foreground">Method</label>
                                  <p className="text-sm capitalize">{(selectedEntry.paymentMethod || 'unknown').replace('_', ' ')}</p>
                                </div>
                              </div>
                              
                              <div>
                                <label className="text-sm font-medium text-muted-foreground">Customer</label>
                                <p className="text-sm">{selectedEntry.customerName || 'Unknown'}</p>
                              </div>

                              <div>
                                <label className="text-sm font-medium text-muted-foreground">Branch</label>
                                <p className="text-sm">{selectedEntry.branch || 'Unknown'}</p>
                              </div>

                              <div>
                                <label className="text-sm font-medium text-muted-foreground">Band Type</label>
                                <p className="text-sm">{selectedEntry.bandType || 'Unknown'}</p>
                              </div>

                              <div>
                                <label className="text-sm font-medium text-muted-foreground">Date</label>
                                <p className="text-sm">{formatDate(selectedEntry.createdAt || selectedEntry.date || new Date())}</p>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center py-8">
                              <p className="text-muted-foreground">Loading payment details...</p>
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {showPagination && (
              <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-muted-foreground">
                  Showing {filteredPayments.length} of {payments.length} entries
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
