"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CreditCard, RefreshCw, Filter, Search, AlertCircle, CheckCircle2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { DateRange } from "react-day-picker"
import { useToast } from "@/lib/hooks/use-toast"
import { format } from "date-fns"
import { usePayments } from "@/lib/hooks/use-payments"

interface Payment {
  id: number
  paymentId: string
  amount: number
  currency: string
  paymentMethod: string
  gatewayName: string
  transactionId: string
  status: string
  statusReason?: string
  failureReason?: string
  retryCount: number
  createdAt: string
  branchName?: string
}

export default function ClientPaymentsPage() {
  const router = useRouter()
  const { toast, success, error } = useToast()
  const [user, setUser] = useState<any>(null)
  const [statusFilter, setStatusFilter] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [dateRange, setDateRange] = useState<DateRange | undefined>()
  
  // Use the same hook as admin dashboard
  const { data: allPayments = [], isLoading, error: paymentsError, refetch } = usePayments()

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await fetch("/api/auth")
        if (response.ok) {
          const data = await response.json()
          if (data.user) {
            setUser(data.user)
          } else {
            router.push("/login")
          }
        } else {
          router.push("/login")
        }
      } catch (error) {
        console.error("Error fetching session:", error)
        router.push("/login")
      }
    }

    fetchSession()
  }, [router])

  // Filter payments using the same data as admin dashboard
  const filteredPayments = allPayments
    .filter(payment => payment && payment.id) // Remove null/undefined payments
    .filter(payment => {
      // Filter out failed payments - hide them from payment history
      if (payment.status === "failed") return false
      
      // Status filter
      if (statusFilter !== "all" && payment.status !== statusFilter) {
        return false
      }

      // Search filter
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase()
        if (!payment.customerName?.toLowerCase().includes(searchLower) &&
            !payment.id?.toString().includes(searchLower) &&
            !payment.paymentMethod?.toLowerCase().includes(searchLower)) {
          return false
        }
      }

      // Date range filter
      if (dateRange?.from) {
        const paymentDate = new Date(payment.createdAt || payment.date)
        const fromDate = new Date(dateRange.from!)
        const toDate = dateRange.to ? new Date(dateRange.to) : fromDate
        
        return paymentDate >= fromDate && paymentDate <= toDate
      }

      return true
    })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "pending":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      case "failed":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="w-4 h-4" />
      case "failed":
        return <AlertCircle className="w-4 h-4" />
      default:
        return <CreditCard className="w-4 h-4" />
    }
  }


  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="mobile-space-y section-spacing animate-in fade-in slide-in-from-right-4 duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mobile-gap animate-in fade-in slide-in-from-top-2 duration-500">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <CreditCard className="w-6 h-6 text-primary" />
            <h1 className="mobile-heading font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
              Payment History
            </h1>
          </div>
          <p className="text-lg text-muted-foreground">
            View your payment transactions and retry failed payments
          </p>
        </div>
      </div>

      {/* Filters */}
      <Card className="animate-in fade-in slide-in-from-top-4 duration-500 delay-100">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search by transaction ID or amount..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <DateRangePicker
              dateRange={dateRange}
              onDateRangeChange={setDateRange}
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                {/* <SelectItem value="failed">Failed</SelectItem> - Hidden failed payments */}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Payments List */}
      <div className="grid grid-cols-1 gap-4">
        {filteredPayments.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <CreditCard className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No payments found</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          filteredPayments.map((payment) => (
            <Card key={payment.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(payment.status)}
                        <h3 className="font-semibold text-lg">
                          AED {(Number(payment.amount) || 0).toFixed(2)}
                        </h3>
                      </div>
                      <Badge className={getStatusColor(payment.status)}>
                        {payment.status}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                      <div>
                        <span className="font-medium">Payment ID:</span> #{payment.id}
                      </div>
                      <div>
                        <span className="font-medium">Method:</span> {payment.paymentMethod}
                      </div>
                      <div>
                        <span className="font-medium">Customer:</span> {payment.customerName}
                      </div>
                      <div>
                        <span className="font-medium">Date:</span>{" "}
                        {format(new Date(payment.createdAt || payment.date), "MMM dd, yyyy HH:mm")}
                      </div>
                      {payment.branch && (
                        <div className="col-span-2">
                          <span className="font-medium">Branch:</span> {payment.branch}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Summary */}
      {filteredPayments.length > 0 && (
        <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
          <CardHeader>
            <CardTitle>Summary</CardTitle>
            <CardDescription className="text-lg">
              Payment statistics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Payments</p>
                <p className="text-2xl font-bold">{filteredPayments.length}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Amount</p>
                <p className="text-2xl font-bold">
                  AED {filteredPayments.reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0).toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-green-500">
                  {filteredPayments.filter(p => p.status === "completed").length}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-yellow-500">
                  {filteredPayments.filter(p => p.status === "pending").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}


