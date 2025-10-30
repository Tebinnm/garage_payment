"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { User, CreditCard, FileText, History, Building2, BarChart3, RefreshCw, Download, ShoppingCart, Plus } from "lucide-react"
import { generateInvoicePDF } from "@/lib/pdf-generator"
import Link from "next/link"
import { format } from "date-fns"
import { PurchaseBandModal } from "@/components/modals/purchase-band-modal"

interface RecentInvoice {
  id: number
  invoiceNumber: string
  amount: number | string
  status: string
  dueDate: string
}

interface RecentPayment {
  id: number
  paymentId: string
  amount: number | string
  status: string
  createdAt: string
}

interface BandConfig {
  bandName: string
  reservedSeats: number
  pricePerSeat: number | string
}

export default function ClientDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalPayments: 0,
    pendingInvoices: 0,
    activeBands: 0,
    failedPayments: 0,
  })
  const [recentInvoices, setRecentInvoices] = useState<RecentInvoice[]>([])
  const [recentPayments, setRecentPayments] = useState<RecentPayment[]>([])
  const [bandConfigs, setBandConfigs] = useState<BandConfig[]>([])
  const [branchInfo, setBranchInfo] = useState<any>(null)
  const [showPurchaseModal, setShowPurchaseModal] = useState(false)
  const [downloadingInvoice, setDownloadingInvoice] = useState<string | null>(null)

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await fetch("/api/auth")
        if (response.ok) {
          const data = await response.json()
          if (data.user) {
            setUser(data.user)
            // Fetch all client data
            fetchClientData()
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

  const fetchClientData = async () => {
    try {
      // Fetch stats
      const statsResponse = await fetch('/api/client/stats', {
        credentials: 'include',
      })
      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        if (statsData.success) {
          setStats({
            totalPayments: statsData.data.totalPayments || 0,
            pendingInvoices: statsData.data.pendingInvoices || 0,
            activeBands: statsData.data.activeBands || 0,
            failedPayments: statsData.data.failedPayments || 0,
          })
        }
      }

      // Fetch recent invoices
      const invoicesResponse = await fetch('/api/client/invoices?limit=3', {
        credentials: 'include',
      })
      if (invoicesResponse.ok) {
        const invoicesData = await invoicesResponse.json()
        if (invoicesData.success) {
          setRecentInvoices(invoicesData.data.slice(0, 3))
        }
      }

      // Fetch recent payments (excluding failed payments)
      const paymentsResponse = await fetch('/api/client/payments?limit=3', {
        credentials: 'include',
      })
      if (paymentsResponse.ok) {
        const paymentsData = await paymentsResponse.json()
        if (paymentsData.success) {
          // Filter out failed payments from recent payments display
          const nonFailedPayments = paymentsData.data.filter((payment: any) => payment.status !== "failed")
          setRecentPayments(nonFailedPayments.slice(0, 3))
        }
      }

      // Fetch account data for band configs
      const accountResponse = await fetch('/api/client/account', {
        credentials: 'include',
      })
      if (accountResponse.ok) {
        const accountData = await accountResponse.json()
        if (accountData.success) {
          setBandConfigs(accountData.data.bandConfigs || [])
          if (accountData.data.user?.branchName) {
            setBranchInfo({
              name: accountData.data.user.branchName,
              location: accountData.data.user.branchLocation,
            })
          }
        }
      }
    } catch (error) {
      console.error("Error fetching client data:", error)
    }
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

  const handleDownloadInvoice = async (invoice: RecentInvoice) => {
    try {
      setDownloadingInvoice(invoice.id.toString())
      
      // Convert invoice to the format expected by PDF generator (same as admin dashboard)
      const pdfInvoice = {
        id: invoice.invoiceNumber || 'N/A',
        customer: user?.name || 'Unknown',
        amount: `AED ${(Number(invoice.amount) || 0).toFixed(2)}`,
        status: invoice.status,
        date: format(new Date(invoice.dueDate), 'MMM dd, yyyy'),
      }
      
      // Use the same PDF generation as admin dashboard
      await generateInvoicePDF(pdfInvoice)
      
    } catch (error) {
      console.error('Error downloading invoice:', error)
      // You could add a toast notification here
    } finally {
      setDownloadingInvoice(null)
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
            <User className="w-6 h-6 text-primary" />
            <h1 className="mobile-heading font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
              Dashboard
            </h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Welcome back, {user?.name || 'Client'}! Here's your account overview.
          </p>
        </div>
        <Button 
          onClick={() => setShowPurchaseModal(true)}
          className="animate-in fade-in slide-in-from-right-2 duration-500 delay-200"
        >
          <Plus className="w-4 h-4 mr-2" />
          Purchase New Band
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-top-4 duration-500 delay-100">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Invoices</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingInvoices}</div>
            <p className="text-lg text-muted-foreground">Awaiting payment</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Payments</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPayments}</div>
            <p className="text-lg text-muted-foreground">Lifetime payments</p>
          </CardContent>
        </Card>

        {/* Failed Payments card hidden */}
        {/* <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed Payments</CardTitle>
            <RefreshCw className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">{stats.failedPayments}</div>
            <p className="text-lg text-muted-foreground">Need attention</p>
          </CardContent>
        </Card> */}

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Bands</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeBands}</div>
            <p className="text-lg text-muted-foreground">Current plans</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions - HIDDEN */}
      {/* <Card className="animate-in fade-in slide-in-from-top-4 duration-500 delay-150">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription className="text-lg">
            Access your invoices, payments, and reports
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <Link href="/client/invoices" className="w-full">
              <Button variant="outline" className="w-full h-auto py-6 flex flex-col gap-2 hover:bg-primary/5 transition-all">
                <FileText className="w-8 h-8 text-primary" />
                <span className="font-semibold">Invoices</span>
                <span className="text-lg text-muted-foreground">View & download</span>
              </Button>
            </Link>

            <Link href="/client/payments" className="w-full">
              <Button variant="outline" className="w-full h-auto py-6 flex flex-col gap-2 hover:bg-primary/5 transition-all">
                <History className="w-8 h-8 text-primary" />
                <span className="font-semibold">Payment History</span>
                <span className="text-lg text-muted-foreground">View transactions</span>
              </Button>
            </Link>

            <Link href="/client/payments" className="w-full">
              <Button variant="outline" className="w-full h-auto py-6 flex flex-col gap-2 hover:bg-primary/5 transition-all">
                <RefreshCw className="w-8 h-8 text-primary" />
                <span className="font-semibold">Retry Payments</span>
                <span className="text-lg text-muted-foreground">Retry failed</span>
              </Button>
            </Link>

            <Link href="/client/account" className="w-full">
              <Button variant="outline" className="w-full h-auto py-6 flex flex-col gap-2 hover:bg-primary/5 transition-all">
                <User className="w-8 h-8 text-primary" />
                <span className="font-semibold">My Account</span>
                <span className="text-lg text-muted-foreground">View details</span>
              </Button>
            </Link>

            <Link href="/client/reports" className="w-full">
              <Button variant="outline" className="w-full h-auto py-6 flex flex-col gap-2 hover:bg-primary/5 transition-all">
                <BarChart3 className="w-8 h-8 text-primary" />
                <span className="font-semibold">Reports</span>
                <span className="text-lg text-muted-foreground">View reports</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card> */}

      {/* Band Plan & Branch Details (Read-only) */}
      <div className="space-y-6">
        {/* Band Plans */}
        {bandConfigs.length > 0 && (
          <Card className="animate-in fade-in slide-in-from-left-4 duration-500 delay-200">
            <CardHeader>
              <CardTitle>Current Band Plans</CardTitle>
              <CardDescription className="text-lg">
                Your active subscription bands and pricing
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {bandConfigs.map((band, index) => {
                  const pricePerSeat = Number(band.pricePerSeat) || 0
                  const reservedSeats = Number(band.reservedSeats) || 0
                  const totalCost = reservedSeats * pricePerSeat
                  
                  return (
                    <div
                      key={index}
                      className="p-4 bg-muted/50 rounded-lg border border-border/50"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-2 h-2 bg-primary rounded-full"></div>
                            <p className="font-semibold text-base">{band.bandName}</p>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <p className="text-sm text-muted-foreground">Seats Reserved</p>
                              <p className="text-lg font-medium">{reservedSeats} seats</p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-sm text-muted-foreground">Price per Seat</p>
                              <p className="text-lg font-medium">AED {pricePerSeat.toFixed(2)}</p>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground mb-1">Monthly Cost</p>
                          <p className="text-xl font-bold text-primary">
                            AED {totalCost.toFixed(2)}
                          </p>
                        </div>
                      </div>
                      
                      {/* Individual Users Count */}
                      <div className="pt-3 border-t border-border/50">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium text-muted-foreground">Active Users</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">
                              {reservedSeats} of {reservedSeats} seats used
                            </span>
                            <div className="flex items-center gap-1">
                              {Array.from({ length: Math.min(reservedSeats, 5) }, (_, i) => (
                                <div key={i} className="w-2 h-2 bg-green-500 rounded-full"></div>
                              ))}
                              {reservedSeats > 5 && (
                                <span className="text-xs text-muted-foreground">+{reservedSeats - 5}</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="mt-2 text-xs text-muted-foreground">
                          {reservedSeats === 0 ? 'No users assigned' : 
                           reservedSeats === 1 ? '1 user assigned to this band' : 
                           `${reservedSeats} users assigned to this band`}
                        </div>
                      </div>
                    </div>
                  )
                })}
                <div className="flex items-center justify-between pt-3 border-t border-border">
                  <span className="font-semibold">Total Monthly Cost</span>
                  <span className="text-xl font-bold text-primary">
                    AED {bandConfigs.reduce((sum, b) => {
                      const seats = Number(b.reservedSeats) || 0
                      const price = Number(b.pricePerSeat) || 0
                      return sum + (seats * price)
                    }, 0).toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Branch Information */}
        {branchInfo && (
          <Card className="animate-in fade-in slide-in-from-right-4 duration-500 delay-200">
            <CardHeader>
              <CardTitle>Branch Details</CardTitle>
              <CardDescription className="text-lg">
                Your assigned branch information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Building2 className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-lg text-muted-foreground">Branch Name</p>
                    <p className="font-semibold text-lg">{branchInfo.name}</p>
                  </div>
                </div>
                {branchInfo.location && (
                  <div className="flex items-start gap-3">
                    <Building2 className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-lg text-muted-foreground">Location</p>
                      <p className="font-semibold text-lg">{branchInfo.location}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Recent Invoices & Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Invoices */}
        <Card className="animate-in fade-in slide-in-from-left-4 duration-500 delay-250">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Invoices</CardTitle>
              <CardDescription className="text-lg">Your latest invoices</CardDescription>
            </div>
            <Link href="/client/invoices">
              <Button variant="ghost" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentInvoices.length > 0 ? (
              <div className="space-y-3">
                {recentInvoices.map((invoice) => (
                  <div
                    key={invoice.id}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                  >
                    <div className="flex-1">
                      <p className="font-medium">{invoice.invoiceNumber}</p>
                      <p className="text-lg text-muted-foreground">
                        Due: {format(new Date(invoice.dueDate), "MMM dd, yyyy")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(invoice.status)}>
                        {invoice.status}
                      </Badge>
                      <span className="font-semibold">AED {(Number(invoice.amount) || 0).toFixed(2)}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDownloadInvoice(invoice)}
                        disabled={downloadingInvoice === invoice.id.toString()}
                        className="h-8 w-8 p-0 hover:bg-primary/10"
                      >
                        {downloadingInvoice === invoice.id.toString() ? (
                          <RefreshCw className="h-4 w-4 animate-spin text-primary" />
                        ) : (
                          <Download className="h-4 w-4 text-muted-foreground hover:text-primary" />
                        )}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-4 text-lg">No invoices yet</p>
            )}
          </CardContent>
        </Card>

        {/* Recent Payments */}
        <Card className="animate-in fade-in slide-in-from-right-4 duration-500 delay-250">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Payments</CardTitle>
              <CardDescription className="text-lg">Latest transactions</CardDescription>
            </div>
            <Link href="/client/payments">
              <Button variant="ghost" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentPayments.length > 0 ? (
              <div className="space-y-3">
                {recentPayments.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                  >
                    <div className="flex-1">
                      <p className="font-medium">{payment.paymentId}</p>
                      <p className="text-lg text-muted-foreground">
                        {format(new Date(payment.createdAt), "MMM dd, yyyy HH:mm")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(payment.status)}>
                        {payment.status}
                      </Badge>
                      <span className="font-semibold">AED {(Number(payment.amount) || 0).toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-4 text-lg">No payments yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Purchase Band Modal */}
      <PurchaseBandModal
        open={showPurchaseModal}
        onOpenChange={setShowPurchaseModal}
        onPurchaseSuccess={() => {
          // Refresh data after successful purchase
          fetchClientData()
        }}
      />
    </div>
  )
}

