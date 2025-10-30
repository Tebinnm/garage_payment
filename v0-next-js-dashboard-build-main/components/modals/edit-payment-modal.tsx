"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { X } from "lucide-react"
import { formatDateForInput } from "@/lib/date-utils"

interface Payment {
  id: string
  customerName: string
  amount: number
  bandType?: string
  branch?: string
  branchId?: string | null
  status: string
  paymentMethod?: string
  date?: string
}

interface EditPaymentModalProps {
  payment: Payment | null
  onClose: () => void
  onPaymentUpdated: (payment: Payment) => void
  isAddMode?: boolean
}

export function EditPaymentModal({ payment, onClose, onPaymentUpdated, isAddMode = false }: EditPaymentModalProps) {
  // Guard clause for null payment when not in add mode
  if (!payment && !isAddMode) {
    return null
  }

  const [formData, setFormData] = useState({
    customerName: payment?.customerName || "",
    amount: payment?.amount?.toString() || "",
    bandType: payment?.bandType || "Basic",
    branch: payment?.branch || "",
    status: payment?.status || "completed",
    paymentMethod: payment?.paymentMethod || "card",
    date: payment?.date ? formatDateForInput(payment.date) : formatDateForInput(new Date()),
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [branches, setBranches] = useState<Array<{id: string, name: string}>>([])

  // Update form data when payment prop changes
  useEffect(() => {
    if (payment) {
      setFormData({
        customerName: payment.customerName || "",
        amount: payment.amount?.toString() || "",
        bandType: payment.bandType || "Basic",
        branch: payment.branch || "",
        status: payment.status || "completed",
        paymentMethod: payment.paymentMethod || "card",
        date: payment.date ? formatDateForInput(payment.date) : formatDateForInput(new Date()),
      })
    } else if (isAddMode) {
      // Reset form for new payment
      setFormData({
        customerName: "",
        amount: "",
        bandType: "Basic",
        branch: "",
        status: "completed",
        paymentMethod: "card",
        date: formatDateForInput(new Date()),
      })
    }
  }, [payment, isAddMode])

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
        // Create new payment
        const response = await fetch('/api/payments', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            customerName: formData.customerName,
            amount: amount,
            bandType: formData.bandType,
            branch: formData.branch || null,
            paymentMethod: formData.paymentMethod,
            status: formData.status,
          }),
        })

        const data = await response.json()

        if (data.success) {
          setSuccess(true)
          setTimeout(() => {
            onPaymentUpdated(data.data)
          }, 500)
        } else {
          setError(data.error || 'Failed to create payment')
        }
      } else if (payment) {
        // Update existing payment
        const response = await fetch(`/api/payments/${payment.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            customerName: formData.customerName,
            amount: amount,
            bandType: formData.bandType,
            branch: formData.branch || null,
            paymentMethod: formData.paymentMethod,
            status: formData.status,
          }),
        })

        const data = await response.json()

        if (data.success) {
          setSuccess(true)
          setTimeout(() => {
            onPaymentUpdated(data.data)
          }, 500)
        } else {
          setError(data.error || 'Failed to update payment')
        }
      }
    } catch (err) {
      setError(isAddMode ? 'Failed to create payment' : 'Failed to update payment')
      console.error(`Error ${isAddMode ? 'creating' : 'updating'} payment:`, err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isAddMode ? "Add New Payment" : "Edit Payment"}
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
                  {isAddMode ? 'Payment created successfully!' : 'Payment updated successfully!'}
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
              <Label htmlFor="bandType">Band Type</Label>
              <Select
                value={formData.bandType}
                onValueChange={(value) => setFormData({ ...formData, bandType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Basic">Basic</SelectItem>
                  <SelectItem value="Premium">Premium</SelectItem>
                  <SelectItem value="VIP">VIP</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="branch">Branch</Label>
              <Select
                value={formData.branch || "none"}
                onValueChange={(value) => setFormData({ ...formData, branch: value === "none" ? "" : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a branch" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Branch</SelectItem>
                  {branches.map((branch) => (
                    <SelectItem key={branch.id} value={branch.name}>
                      {branch.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="paymentMethod">Payment Method</Label>
              <Select
                value={formData.paymentMethod}
                onValueChange={(value) => setFormData({ ...formData, paymentMethod: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="card">Card</SelectItem>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="online">Online Payment</SelectItem>
                </SelectContent>
              </Select>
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
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="refunded">Refunded</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">Payment Date</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
              <p className="text-lg text-muted-foreground">
                The date when the payment was made
              </p>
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
                isAddMode ? "✓ Payment Created!" : "✓ Payment Updated!"
              ) : loading ? (
                isAddMode ? "Creating..." : "Updating..."
              ) : (
                isAddMode ? "Create Payment" : "Update Payment"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

