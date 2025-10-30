"use client"

import { useEffect } from "react"
import { useForm, FormProvider } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form"
import { useCreateInvoice, useUpdateInvoice } from "@/lib/hooks/use-invoices"
import { createInvoiceSchema, updateInvoiceSchema, type InvoiceFormData } from "@/lib/validations/invoice.schema"
import { formatDateForInput } from "@/lib/date-utils"
import { useState } from "react"
import { Loader2 } from "lucide-react"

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

interface Branch {
  id: string
  name: string
}

interface EditInvoiceModalProps {
  invoice: Invoice | null
  onClose: () => void
  onInvoiceUpdated: (invoice: Invoice) => void
  isAddMode?: boolean
}

export function EditInvoiceModalZod({ invoice, onClose, onInvoiceUpdated, isAddMode = false }: EditInvoiceModalProps) {
  const [branches, setBranches] = useState<Branch[]>([])
  const createInvoice = useCreateInvoice()
  const updateInvoice = useUpdateInvoice()

  // Determine which schema to use
  const schema = isAddMode ? createInvoiceSchema : updateInvoiceSchema

  // Initialize form with React Hook Form + Zod
  const form = useForm<InvoiceFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      customerName: invoice?.customerName || "",
      amount: invoice?.amount || 0,
      status: invoice?.status || "pending",
      issuedDate: formatDateForInput(invoice?.issuedDate || new Date()),
      dueDate: formatDateForInput(invoice?.dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)),
      branchId: invoice?.branchId || undefined,
    },
  })

  // Fetch branches for dropdown
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const response = await fetch('/api/branches')
        const data = await response.json()
        if (data.success) {
          setBranches(data.data.map((b: any) => ({ id: b.id.toString(), name: b.name })))
        }
      } catch (err) {
        console.error('Error fetching branches:', err)
      }
    }
    fetchBranches()
  }, [])

  // Handle form submission
  const onSubmit = (data: InvoiceFormData) => {
    const mutation = isAddMode ? createInvoice : updateInvoice

    const payload = isAddMode
      ? data
      : { ...data, id: invoice!.id }

    mutation.mutate(payload as any, {
      onSuccess: (result) => {
        onInvoiceUpdated(result)
        form.reset()
      },
      onError: (error) => {
        form.setError("root", {
          message: error instanceof Error ? error.message : "Failed to save invoice"
        })
      }
    })
  }

  const isSubmitting = createInvoice.isPending || updateInvoice.isPending

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isAddMode ? "Add New Invoice" : "Edit Invoice"}
          </DialogTitle>
        </DialogHeader>

        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="form-field-spacing">
            {/* Customer Name */}
            <FormField
              control={form.control}
              name="customerName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Customer Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter customer name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Amount */}
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount (AED)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="0.00"
                      step="0.01"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Status */}
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="overdue">Overdue</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Issued Date */}
            <FormField
              control={form.control}
              name="issuedDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Issued Date</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Due Date */}
            <FormField
              control={form.control}
              name="dueDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Due Date</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Branch */}
            <FormField
              control={form.control}
              name="branchId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Branch (Optional)</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a branch" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="none">No Branch</SelectItem>
                      {branches.map((branch) => (
                        <SelectItem key={branch.id} value={branch.id}>
                          {branch.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Root Error Message */}
            {form.formState.errors.root && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">{form.formState.errors.root.message}</p>
              </div>
            )}

            {/* Footer Buttons */}
            <DialogFooter className="modal-footer-spacing">
              <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isAddMode ? "Create Invoice" : "Update Invoice"}
              </Button>
            </DialogFooter>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  )
}

