"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { FileText, Download, Eye, Filter, Search } from "lucide-react"
import { generateInvoicePDF } from "@/lib/pdf-generator"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { format } from "date-fns"

interface Invoice {
  id: number
  invoiceNumber: string
  customerName: string
  amount: number
  status: string
  dueDate: string
  issuedDate: string
  branchName?: string
  createdAt: string
}

export default function ClientInvoicesPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([])
  const [statusFilter, setStatusFilter] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [downloadingInvoice, setDownloadingInvoice] = useState<string | null>(null)

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await fetch("/api/auth")
        if (response.ok) {
          const data = await response.json()
          if (data.user) {
            setUser(data.user)
            fetchInvoices()
          } else {
            router.push("/login")
          }
        } else {
          router.push("/login")
        }
      } catch (error) {
        console.error("Error fetching session:", error)
        router.push("/login")
      } finally {
        setLoading(false)
      }
    }

    fetchSession()
  }, [router])

  const fetchInvoices = async () => {
    try {
      const response = await fetch("/api/client/invoices")
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setInvoices(data.data)
          setFilteredInvoices(data.data)
        }
      }
    } catch (error) {
      console.error("Error fetching invoices:", error)
    }
  }

  // Filter invoices
  useEffect(() => {
    let filtered = invoices

    if (statusFilter !== "all") {
      filtered = filtered.filter(inv => inv.status === statusFilter)
    }

    if (searchTerm) {
      filtered = filtered.filter(inv =>
        inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.amount.toString().includes(searchTerm)
      )
    }

    setFilteredInvoices(filtered)
  }, [statusFilter, searchTerm, invoices])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "pending":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      case "overdue":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
    }
  }

  const handleDownload = async (invoice: Invoice) => {
    try {
      setDownloadingInvoice(invoice.id.toString())
      
      // Convert invoice to the format expected by PDF generator (same as admin dashboard)
      const pdfInvoice = {
        id: invoice.invoiceNumber || 'N/A',
        customer: invoice.customerName || 'Unknown',
        amount: `AED ${(Number(invoice.amount) || 0).toFixed(2)}`,
        status: invoice.status,
        date: format(new Date(invoice.createdAt), 'MMM dd, yyyy'),
      }
      
      // Use the same PDF generation as admin dashboard
      await generateInvoicePDF(pdfInvoice)
      
    } catch (error) {
      console.error('Error downloading invoice:', error)
      alert('Failed to download invoice. Please try again.')
    } finally {
      setDownloadingInvoice(null)
    }
  }

  const handleView = (invoice: Invoice) => {
    // Navigate to invoice details
    router.push(`/client/invoices/${invoice.id}`)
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
            <FileText className="w-6 h-6 text-primary" />
            <h1 className="mobile-heading font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
              My Invoices
            </h1>
          </div>
          <p className="text-lg text-muted-foreground">
            View and download your personal invoices
          </p>
        </div>
      </div>

      {/* Filters */}
      <Card className="animate-in fade-in slide-in-from-top-4 duration-500 delay-100">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search by invoice number or amount..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Invoices List */}
      <div className="grid grid-cols-1 gap-4">
        {filteredInvoices.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No invoices found</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          filteredInvoices.map((invoice) => (
            <Card key={invoice.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg">{invoice.invoiceNumber}</h3>
                      <Badge className={getStatusColor(invoice.status)}>
                        {invoice.status}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                      <div>
                        <span className="font-medium">Amount:</span> AED {(Number(invoice.amount) || 0).toFixed(2)}
                      </div>
                      <div>
                        <span className="font-medium">Issued:</span>{" "}
                        {format(new Date(invoice.issuedDate), "MMM dd, yyyy")}
                      </div>
                      <div>
                        <span className="font-medium">Due Date:</span>{" "}
                        {format(new Date(invoice.dueDate), "MMM dd, yyyy")}
                      </div>
                      {invoice.branchName && (
                        <div>
                          <span className="font-medium">Branch:</span> {invoice.branchName}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleView(invoice)}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      View
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => handleDownload(invoice)}
                      disabled={downloadingInvoice === invoice.id.toString()}
                    >
                      {downloadingInvoice === invoice.id.toString() ? (
                        <>
                          <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Downloading...
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Summary */}
      {filteredInvoices.length > 0 && (
        <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
          <CardHeader>
            <CardTitle>Summary</CardTitle>
            <CardDescription className="text-lg">
              Invoice statistics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Invoices</p>
                <p className="text-2xl font-bold">{filteredInvoices.length}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Amount</p>
                <p className="text-2xl font-bold">
                  AED {filteredInvoices.reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0).toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Paid</p>
                <p className="text-2xl font-bold text-green-500">
                  {filteredInvoices.filter(inv => inv.status === "paid").length}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-yellow-500">
                  {filteredInvoices.filter(inv => inv.status === "pending").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

