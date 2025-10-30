"use client"

import { useState, useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Download, Edit, Trash2, Plus, Search, ArrowUp, ArrowDown, X } from "lucide-react"
import { generateInvoicePDF } from "@/lib/pdf-generator"
import { EditInvoiceModal } from "@/components/modals/edit-invoice-modal"
import { formatDate } from "@/lib/date-utils"
import { useInvoices, useDeleteInvoice } from "@/lib/hooks/use-invoices"
import { processItems, type SortDirection } from "@/lib/filters"
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog"
import { useToast } from "@/lib/hooks/use-toast"
import { TableSkeleton, TableLoadingOverlay } from "@/components/ui/spinner"
import { NoInvoicesEmptyState, NoResultsEmptyState, ErrorEmptyState } from "@/components/ui/empty-state"
import { DateRange } from "react-day-picker"
import { format as formatDateFns } from "date-fns"

interface Invoice {
  id: string
  invoiceNumber?: string
  customerName: string
  amount: number
  status: string
  dueDate?: string | null
  issuedDate?: string | null
  createdAt?: string
  branchId?: string | null
  branchName?: string | null
}

interface InvoicesTableProps {
  searchTerm?: string
  statusFilter?: string
  dateFilter?: string
  dateRange?: DateRange
}

export function InvoicesTable({ searchTerm: externalSearch = "", statusFilter: externalStatus = "all-status", dateFilter = "all-time", dateRange }: InvoicesTableProps = {}) {
  const { data: invoices = [], isLoading: loading, error } = useInvoices()
  const deleteInvoice = useDeleteInvoice()
  const { toast } = useToast()
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isAddMode, setIsAddMode] = useState(false)
  
  // Confirmation dialog state
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [invoiceToDelete, setInvoiceToDelete] = useState<Invoice | null>(null)
  
  // Use external filters
  const searchTerm = externalSearch
  const statusFilter = externalStatus === "all-status" ? "all" : externalStatus
  
  // Process invoices with filters and sorting
  const filteredInvoices = useMemo(() => {
    let filtered = processItems(invoices, {
      search: searchTerm,
      searchFields: ['customerName', 'invoiceNumber'],
      filters: {
        status: statusFilter !== 'all' ? statusFilter : undefined,
      },
      sortBy: 'createdAt',
      sortDirection: 'desc',
    })

    // Apply date range filter
    if (dateRange?.from) {
      filtered = filtered.filter((invoice) => {
        const invoiceDate = new Date(invoice.issuedDate || invoice.createdAt || '')
        const fromDate = new Date(dateRange.from!)
        const toDate = dateRange.to ? new Date(dateRange.to) : fromDate
        
        return invoiceDate >= fromDate && invoiceDate <= toDate
      })
    }
    
    // Date filter
    if (dateFilter !== 'all-time') {
      const now = new Date()
      filtered = filtered.filter(invoice => {
        const createdDate = new Date(invoice.createdAt || '')
        
        if (dateFilter === 'this-month') {
          return createdDate.getMonth() === now.getMonth() && createdDate.getFullYear() === now.getFullYear()
        } else if (dateFilter === 'last-month') {
          const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1)
          return createdDate.getMonth() === lastMonth.getMonth() && createdDate.getFullYear() === lastMonth.getFullYear()
        } else if (dateFilter === 'this-year') {
          return createdDate.getFullYear() === now.getFullYear()
        }
        return true
      })
    }
    
    return filtered
  }, [invoices, searchTerm, statusFilter, dateFilter])

  const handleDownload = async (invoice: Invoice) => {
    // Convert API invoice to the format expected by PDF generator
    const pdfInvoice = {
      id: invoice.invoiceNumber || 'N/A',
      customer: invoice.customerName || 'Unknown',
      amount: `AED ${(Number(invoice.amount) || 0).toFixed(2)}`,
      status: invoice.status,
      date: formatDate(invoice.createdAt),
    }
    await generateInvoicePDF(pdfInvoice)
  }

  const handleEdit = (invoice: Invoice) => {
    setSelectedInvoice(invoice)
    setIsAddMode(false)
    setIsModalOpen(true)
  }

  const handleAdd = () => {
    setSelectedInvoice(null)
    setIsAddMode(true)
    setIsModalOpen(true)
  }

  const openDeleteConfirmation = (invoice: Invoice) => {
    setInvoiceToDelete(invoice)
    setDeleteConfirmOpen(true)
  }

  const handleDelete = async () => {
    if (!invoiceToDelete) return
    
    const toastId = toast.loading(`Deleting invoice ${invoiceToDelete.invoiceNumber || 'N/A'}...`)
    
    deleteInvoice.mutate(invoiceToDelete.id, {
      onSuccess: () => {
        toast.success('Invoice deleted', {
          description: `Invoice ${invoiceToDelete.invoiceNumber || 'N/A'} has been successfully deleted.`
        })
      },
      onError: (error) => {
        toast.error('Failed to delete invoice', {
          description: error instanceof Error ? error.message : 'An error occurred while deleting the invoice.'
        })
      }
    })
    
    setInvoiceToDelete(null)
  }

  const handleInvoiceUpdated = (updatedInvoice: Invoice) => {
    // React Query will automatically refetch after mutation
    setIsModalOpen(false)
    setSelectedInvoice(null)
    
    // Show success toast
    toast.success(
      isAddMode ? 'Invoice created successfully' : 'Invoice updated successfully',
      {
        description: `Invoice ${updatedInvoice.invoiceNumber || 'N/A'} has been ${isAddMode ? 'created' : 'updated'}.`
      }
    )
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedInvoice(null)
    setIsAddMode(false)
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-0">
          <div className="flex justify-between items-center p-4 border-b">
            <h2 className="text-lg font-semibold">Invoices</h2>
            <Button onClick={handleAdd} size="sm" disabled>
              <Plus className="w-4 h-4 mr-2" />
              Add Invoice
            </Button>
          </div>
          <TableSkeleton rows={5} />
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-0">
          <div className="flex justify-between items-center p-4 border-b">
            <h2 className="text-lg font-semibold">Invoices</h2>
            <Button onClick={handleAdd} size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Add Invoice
            </Button>
          </div>
          <ErrorEmptyState 
            title="Failed to load invoices"
            description={error instanceof Error ? error.message : 'An error occurred while loading invoices'}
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
      <Card>
        <CardContent className="p-0">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center p-4 border-b gap-3">
            <h2 className="text-lg font-semibold">Invoices</h2>
            <Button onClick={handleAdd} size="sm" className="w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              Add Invoice
            </Button>
          </div>
          
          {/* Desktop Table View */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-border bg-muted/50">
                <tr>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Invoice ID</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Customer</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Amount</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Due Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((invoice) => (
                  <tr key={invoice.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                    <td className="py-4 px-4">
                      <span className="font-medium">{invoice.invoiceNumber || 'N/A'}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-sm text-muted-foreground">{invoice.customerName}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-semibold">AED {(Number(invoice.amount) || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </td>
                    <td className="py-4 px-4">
                      <Badge
                        variant={
                          invoice.status === "paid"
                            ? "default"
                            : invoice.status === "pending"
                              ? "secondary"
                              : "destructive"
                        }
                        className={
                          invoice.status === "paid"
                            ? "bg-primary text-primary-foreground"
                            : invoice.status === "pending"
                              ? "bg-yellow-500 text-white"
                              : ""
                        }
                      >
                        {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                      </Badge>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-sm text-muted-foreground">
                        {formatDate(invoice.dueDate)}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-sm text-muted-foreground">
                        {formatDate(invoice.createdAt)}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(invoice)} title="Edit">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDownload(invoice)} title="Download PDF">
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => openDeleteConfirmation(invoice)} title="Delete">
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="lg:hidden">
            <div className="space-y-3 p-4">
              {filteredInvoices.map((invoice) => (
                <Card key={invoice.id} className="hover:shadow-md transition-all duration-200">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-semibold text-sm">{invoice.invoiceNumber || 'N/A'}</h3>
                        <p className="text-sm text-muted-foreground">{invoice.customerName}</p>
                      </div>
                      <Badge
                        variant={
                          invoice.status === "paid"
                            ? "default"
                            : invoice.status === "pending"
                              ? "secondary"
                              : "destructive"
                        }
                        className={
                          invoice.status === "paid"
                            ? "bg-primary text-primary-foreground"
                            : invoice.status === "pending"
                              ? "bg-yellow-500 text-white"
                              : ""
                        }
                      >
                        {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                      </Badge>
                    </div>
                    
                    <div className="space-y-2 mb-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Amount:</span>
                        <span className="font-semibold">AED {(Number(invoice.amount) || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Due Date:</span>
                        <span>{formatDate(invoice.dueDate)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Created:</span>
                        <span>{formatDate(invoice.createdAt)}</span>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(invoice)} className="flex-1">
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDownload(invoice)} className="flex-1">
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => openDeleteConfirmation(invoice)} className="text-red-500">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {filteredInvoices.length === 0 && (
            <div className="p-4">
              {invoices.length === 0 ? (
                <NoInvoicesEmptyState 
                  action={{
                    label: "Create Invoice",
                    onClick: handleAdd
                  }}
                />
              ) : (
                <NoResultsEmptyState 
                  title="No invoices match your filters"
                  description="Try adjusting your search criteria or clearing filters to see more results."
                  action={{
                    label: "Clear Filters",
                    onClick: () => {
                      // Clear filters logic would go here
                      window.location.reload()
                    }
                  }}
                />
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {isModalOpen && (
        <EditInvoiceModal
          invoice={selectedInvoice}
          onClose={handleCloseModal}
          onInvoiceUpdated={handleInvoiceUpdated}
          isAddMode={isAddMode}
        />
      )}

      <ConfirmationDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title="Delete Invoice"
        description={`Are you sure you want to delete invoice ${invoiceToDelete?.invoiceNumber || 'N/A'}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </>
  )
}
