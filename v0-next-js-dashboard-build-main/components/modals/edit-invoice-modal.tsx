"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { X } from "lucide-react"
import { formatDateForInput, addDays } from "@/lib/date-utils"

interface Invoice {
  id: string
  invoiceNumber?: string
  customerName: string
  amount: number
  status: string
  dueDate?: string | null
  issuedDate?: string | null
  branchId?: string | null
  branchName?: string | null
}

interface EditInvoiceModalProps {
  invoice: Invoice | null
  onClose: () => void
  onInvoiceUpdated: (invoice: Invoice) => void
  isAddMode?: boolean
}

export function EditInvoiceModal({ invoice, onClose, onInvoiceUpdated, isAddMode = false }: EditInvoiceModalProps) {
  // Guard clause for null invoice when not in add mode
  if (!invoice && !isAddMode) {
    return null
  }

  const [formData, setFormData] = useState({
    customerName: invoice?.customerName || "",
    amount: invoice?.amount?.toString() || "",
    status: invoice?.status || "pending",
    dueDate: invoice?.dueDate ? formatDateForInput(invoice.dueDate) : formatDateForInput(addDays(new Date(), 30)),
    issuedDate: invoice?.issuedDate ? formatDateForInput(invoice.issuedDate) : formatDateForInput(new Date()),
    branchId: invoice?.branchId || "",
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [branches, setBranches] = useState<Array<{id: string, name: string}>>([])

  // Update form data when invoice prop changes
  useEffect(() => {
    if (invoice) {
      setFormData({
        customerName: invoice.customerName || "",
        amount: invoice.amount?.toString() || "",
        status: invoice.status || "pending",
        dueDate: invoice.dueDate ? formatDateForInput(invoice.dueDate) : formatDateForInput(addDays(new Date(), 30)),
        issuedDate: invoice.issuedDate ? formatDateForInput(invoice.issuedDate) : formatDateForInput(new Date()),
        branchId: invoice.branchId || "",
      })
    } else if (isAddMode) {
      // Reset form for new invoice
      setFormData({
        customerName: "",
        amount: "",
        status: "pending",
        dueDate: formatDateForInput(addDays(new Date(), 30)),
        issuedDate: formatDateForInput(new Date()),
        branchId: "",
      })
    }
  }, [invoice, isAddMode])

  // Fetch branches for selection
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const response = await fetch('/api/branches')
        const data = await response.json()
        if (data.success) {
          setBranches(data.data)
        }
      } catch (err) {
        console.error('Error fetching branches:', err)
      }
    }
    fetchBranches()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const amount = parseFloat(formData.amount)
      if (isNaN(amount) || amount <= 0) {
        setError('Please enter a valid amount')
        setLoading(false)
        return
      }

      if (isAddMode) {
        // Create new invoice
        const response = await fetch('/api/invoices', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            customerName: formData.customerName,
            amount: amount,
            status: formData.status,
            dueDate: formData.dueDate || null,
            branchId: formData.branchId === "none" ? null : formData.branchId || null,
          }),
        })

        const data = await response.json()

        if (data.success) {
          setSuccess(true)
          setTimeout(() => {
            onInvoiceUpdated(data.data)
          }, 500)
        } else {
          setError(data.error || 'Failed to create invoice')
        }
      } else if (invoice) {
        // Update existing invoice
        const response = await fetch(`/api/invoices/${invoice.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            customerName: formData.customerName,
            amount: amount,
            status: formData.status,
            dueDate: formData.dueDate || null,
            branchId: formData.branchId === "none" ? null : formData.branchId || null,
          }),
        })

        const data = await response.json()

        if (data.success) {
          setSuccess(true)
          setTimeout(() => {
            onInvoiceUpdated(data.data)
          }, 500)
        } else {
          setError(data.error || 'Failed to update invoice')
        }
      }
    } catch (err) {
      setError(isAddMode ? 'Failed to create invoice' : 'Failed to update invoice')
      console.error(`Error ${isAddMode ? 'creating' : 'updating'} invoice:`, err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isAddMode ? "Add New Invoice" : "Edit Invoice"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {success && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                <p className="text-sm text-green-600">
                  {isAddMode ? 'Invoice created successfully!' : 'Invoice updated successfully!'}
                </p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="customerName">Customer Name</Label>
              <Input
                id="customerName"
                value={formData.customerName}
                onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="issuedDate">Issued Date</Label>
              <Input
                id="issuedDate"
                type="date"
                value={formData.issuedDate}
                onChange={(e) => setFormData({ ...formData, issuedDate: e.target.value })}
              />
              <p className="text-lg text-muted-foreground">
                The date when the invoice was issued
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dueDate">Due Date</Label>
              <Input
                id="dueDate"
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              />
              <p className="text-lg text-muted-foreground">
                The date when payment is due
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="branch">Branch</Label>
              <Select
                value={formData.branchId}
                onValueChange={(value) => setFormData({ ...formData, branchId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a branch" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Branch</SelectItem>
                  {branches.map((branch) => (
                    <SelectItem key={branch.id} value={branch.id}>
                      {branch.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-6 border-t mt-6">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading || success}
              className={success ? 'bg-green-600 hover:bg-green-700' : ''}
            >
              {loading && <Spinner size="sm" className="mr-2" />}
              {success ? (
                isAddMode ? "✓ Invoice Created!" : "✓ Invoice Updated!"
              ) : loading ? (
                isAddMode ? "Creating..." : "Updating..."
              ) : (
                isAddMode ? "Create Invoice" : "Update Invoice"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

