"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BarChart3, Calendar, Download, FileText, CreditCard, TrendingUp } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { format, startOfMonth, endOfMonth, subMonths } from "date-fns"

interface ReportInvoice {
  id: number
  invoiceNumber: string
  amount: number
  status: string
  dueDate: string
  issuedDate: string
}

interface ReportPayment {
  id: number
  paymentId: string
  amount: number
  status: string
  paymentMethod: string
  createdAt: string
}

export default function ClientReportsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [invoices, setInvoices] = useState<ReportInvoice[]>([])
  const [payments, setPayments] = useState<ReportPayment[]>([])
  
  // Date range filters
  const [startDate, setStartDate] = useState<string>(
    format(startOfMonth(subMonths(new Date(), 1)), "yyyy-MM-dd")
  )
  const [endDate, setEndDate] = useState<string>(
    format(endOfMonth(new Date()), "yyyy-MM-dd")
  )

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await fetch("/api/auth")
        if (response.ok) {
          const data = await response.json()
          if (data.user) {
            setUser(data.user)
            fetchReportData()
          } else {
            router.push("/client/login")
          }
        } else {
          router.push("/client/login")
        }
      } catch (error) {
        console.error("Error fetching session:", error)
        router.push("/client/login")
      } finally {
        setLoading(false)
      }
    }

    fetchSession()
  }, [router])

  const fetchReportData = async () => {
    try {
      // Fetch invoices
      const invoicesResponse = await fetch('/api/client/invoices')
      if (invoicesResponse.ok) {
        const invoicesData = await invoicesResponse.json()
        if (invoicesData.success) {
          setInvoices(invoicesData.data)
        }
      }

      // Fetch payments
      const paymentsResponse = await fetch('/api/client/payments')
      if (paymentsResponse.ok) {
        const paymentsData = await paymentsResponse.json()
        if (paymentsData.success) {
          setPayments(paymentsData.data)
        }
      }
    } catch (error) {
      console.error("Error fetching report data:", error)
    }
  }

  // Filter data by date range
  const filteredInvoices = invoices.filter((invoice) => {
    const invoiceDate = new Date(invoice.issuedDate)
    const start = new Date(startDate)
    const end = new Date(endDate)
    return invoiceDate >= start && invoiceDate <= end
  })

  const filteredPayments = payments.filter((payment) => {
    const paymentDate = new Date(payment.createdAt)
    const start = new Date(startDate)
    const end = new Date(endDate)
    return paymentDate >= start && paymentDate <= end
  })

  // Calculate statistics
  const stats = {
    totalInvoices: filteredInvoices.length,
    totalInvoiceAmount: filteredInvoices.reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0),
    paidInvoices: filteredInvoices.filter((inv) => inv.status === "paid").length,
    pendingInvoices: filteredInvoices.filter((inv) => inv.status === "pending").length,
    overdueInvoices: filteredInvoices.filter((inv) => inv.status === "overdue").length,
    
    totalPayments: filteredPayments.length,
    totalPaymentAmount: filteredPayments.reduce((sum, pay) => sum + (Number(pay.amount) || 0), 0),
    completedPayments: filteredPayments.filter((pay) => pay.status === "completed").length,
    failedPayments: filteredPayments.filter((pay) => pay.status === "failed").length,
  }

  const handleQuickFilter = (months: number) => {
    const end = new Date()
    const start = subMonths(end, months)
    setStartDate(format(start, "yyyy-MM-dd"))
    setEndDate(format(end, "yyyy-MM-dd"))
  }

  const handleExportReport = () => {
    // Create CSV content
    const csvContent = [
      // Invoice section
      "INVOICES",
      "Invoice Number,Amount,Status,Issued Date,Due Date",
      ...filteredInvoices.map((inv) =>
        `${inv.invoiceNumber},${inv.amount},${inv.status},${format(new Date(inv.issuedDate), "yyyy-MM-dd")},${format(new Date(inv.dueDate), "yyyy-MM-dd")}`
      ),
      "",
      // Payment section
      "PAYMENTS",
      "Payment ID,Amount,Status,Payment Method,Date",
      ...filteredPayments.map((pay) =>
        `${pay.paymentId},${pay.amount},${pay.status},${pay.paymentMethod},${format(new Date(pay.createdAt), "yyyy-MM-dd HH:mm")}`
      ),
    ].join("\n")

    // Download CSV
    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `report-${startDate}-to-${endDate}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
      case "completed":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "pending":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      case "overdue":
      case "failed":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
    }
  }

  if (loading) {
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
            <BarChart3 className="w-6 h-6 text-primary" />
            <h1 className="mobile-heading font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
              Reports
            </h1>
          </div>
          <p className="text-lg text-muted-foreground">
            View your invoices and payment reports filtered by date
          </p>
        </div>
        <Button onClick={handleExportReport}>
          <Download className="w-4 h-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Date Range Filter */}
      <Card className="animate-in fade-in slide-in-from-top-4 duration-500 delay-100">
        <CardHeader>
          <CardTitle>Date Range Filter</CardTitle>
          <CardDescription className="text-lg">
            Select a date range to view your reports
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Quick Filters</Label>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickFilter(1)}
                >
                  1 Month
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickFilter(3)}
                >
                  3 Months
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickFilter(6)}
                >
                  6 Months
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in slide-in-from-top-4 duration-500 delay-150">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Invoices</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalInvoices}</div>
            <p className="text-lg text-muted-foreground">
              AED {stats.totalInvoiceAmount.toFixed(2)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Paid Invoices</CardTitle>
            <FileText className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">{stats.paidInvoices}</div>
            <p className="text-lg text-muted-foreground">Successfully paid</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Payments</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPayments}</div>
            <p className="text-lg text-muted-foreground">
              AED {stats.totalPaymentAmount.toFixed(2)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">{stats.completedPayments}</div>
            <p className="text-lg text-muted-foreground">Successful payments</p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Invoices Report */}
        <Card className="animate-in fade-in slide-in-from-left-4 duration-500 delay-200">
          <CardHeader>
            <CardTitle>Invoice Details</CardTitle>
            <CardDescription className="text-lg">
              Invoices in selected date range
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4 text-sm font-medium text-muted-foreground pb-2 border-b">
                <div>Status</div>
                <div>Count</div>
                <div className="text-right">Amount</div>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Badge className={getStatusColor("paid")}>Paid</Badge>
                </div>
                <div>{stats.paidInvoices}</div>
                <div className="text-right font-semibold">
                  AED {filteredInvoices
                    .filter((inv) => inv.status === "paid")
                    .reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0)
                    .toFixed(2)}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Badge className={getStatusColor("pending")}>Pending</Badge>
                </div>
                <div>{stats.pendingInvoices}</div>
                <div className="text-right font-semibold">
                  AED {filteredInvoices
                    .filter((inv) => inv.status === "pending")
                    .reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0)
                    .toFixed(2)}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Badge className={getStatusColor("overdue")}>Overdue</Badge>
                </div>
                <div>{stats.overdueInvoices}</div>
                <div className="text-right font-semibold">
                  AED {filteredInvoices
                    .filter((inv) => inv.status === "overdue")
                    .reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0)
                    .toFixed(2)}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm pt-2 border-t font-semibold">
                <div>Total</div>
                <div>{stats.totalInvoices}</div>
                <div className="text-right text-primary">
                  AED {stats.totalInvoiceAmount.toFixed(2)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payments Report */}
        <Card className="animate-in fade-in slide-in-from-right-4 duration-500 delay-200">
          <CardHeader>
            <CardTitle>Payment Details</CardTitle>
            <CardDescription className="text-lg">
              Payments in selected date range
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4 text-sm font-medium text-muted-foreground pb-2 border-b">
                <div>Status</div>
                <div>Count</div>
                <div className="text-right">Amount</div>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Badge className={getStatusColor("completed")}>Completed</Badge>
                </div>
                <div>{stats.completedPayments}</div>
                <div className="text-right font-semibold">
                  AED {filteredPayments
                    .filter((pay) => pay.status === "completed")
                    .reduce((sum, pay) => sum + (Number(pay.amount) || 0), 0)
                    .toFixed(2)}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Badge className={getStatusColor("pending")}>Pending</Badge>
                </div>
                <div>
                  {filteredPayments.filter((pay) => pay.status === "pending").length}
                </div>
                <div className="text-right font-semibold">
                  AED {filteredPayments
                    .filter((pay) => pay.status === "pending")
                    .reduce((sum, pay) => sum + (Number(pay.amount) || 0), 0)
                    .toFixed(2)}
                </div>
              </div>
              {/* Failed payments row hidden */}
              {/* <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Badge className={getStatusColor("failed")}>Failed</Badge>
                </div>
                <div>{stats.failedPayments}</div>
                <div className="text-right font-semibold">
                  AED {filteredPayments
                    .filter((pay) => pay.status === "failed")
                    .reduce((sum, pay) => sum + (Number(pay.amount) || 0), 0)
                    .toFixed(2)}
                </div>
              </div> */}
              <div className="grid grid-cols-3 gap-4 text-sm pt-2 border-t font-semibold">
                <div>Total</div>
                <div>{stats.totalPayments}</div>
                <div className="text-right text-primary">
                  AED {stats.totalPaymentAmount.toFixed(2)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions in Date Range */}
      <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-250">
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription className="text-lg">
            Latest invoices and payments in selected period
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-semibold mb-2">Recent Invoices</h4>
              {filteredInvoices.slice(0, 5).map((invoice) => (
                <div
                  key={invoice.id}
                  className="flex items-center justify-between p-2 hover:bg-muted/50 rounded-lg"
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium">{invoice.invoiceNumber}</p>
                    <p className="text-lg text-muted-foreground">
                      {format(new Date(invoice.issuedDate), "MMM dd, yyyy")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getStatusColor(invoice.status)} variant="outline">
                      {invoice.status}
                    </Badge>
                    <span className="text-sm font-semibold">
                      AED {(Number(invoice.amount) || 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="pt-4 border-t">
              <h4 className="text-sm font-semibold mb-2">Recent Payments</h4>
              {filteredPayments.slice(0, 5).map((payment) => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between p-2 hover:bg-muted/50 rounded-lg"
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium">{payment.paymentId}</p>
                    <p className="text-lg text-muted-foreground">
                      {format(new Date(payment.createdAt), "MMM dd, yyyy HH:mm")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getStatusColor(payment.status)} variant="outline">
                      {payment.status}
                    </Badge>
                    <span className="text-sm font-semibold">
                      AED {(Number(payment.amount) || 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

