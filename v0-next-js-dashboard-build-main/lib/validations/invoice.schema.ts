import { z } from "zod"

// Invoice form validation schema
export const invoiceSchema = z.object({
  customerName: z
    .string()
    .min(2, "Customer name must be at least 2 characters")
    .max(100, "Customer name must be less than 100 characters")
    .trim(),
  amount: z
    .number({
      required_error: "Amount is required",
      invalid_type_error: "Amount must be a number",
    })
    .positive("Amount must be greater than 0")
    .max(1000000, "Amount must be less than 1,000,000"),
  status: z.enum(["pending", "paid", "overdue", "cancelled"], {
    required_error: "Please select a status",
  }),
  issuedDate: z
    .string()
    .min(1, "Issued date is required")
    .refine((date) => !isNaN(Date.parse(date)), {
      message: "Please enter a valid date",
    }),
  dueDate: z
    .string()
    .min(1, "Due date is required")
    .refine((date) => !isNaN(Date.parse(date)), {
      message: "Please enter a valid date",
    }),
  branchId: z.string().optional(),
})

// Validate that due date is after issued date
export const invoiceSchemaWithDateValidation = invoiceSchema.refine(
  (data) => {
    const issued = new Date(data.issuedDate)
    const due = new Date(data.dueDate)
    return due >= issued
  },
  {
    message: "Due date must be on or after the issued date",
    path: ["dueDate"],
  }
)

// For creating new invoices
export const createInvoiceSchema = invoiceSchemaWithDateValidation

// For updating existing invoices
export const updateInvoiceSchema = invoiceSchemaWithDateValidation.extend({
  id: z.string(),
})

// Type inference
export type InvoiceFormData = z.infer<typeof invoiceSchema>
export type CreateInvoiceFormData = z.infer<typeof createInvoiceSchema>
export type UpdateInvoiceFormData = z.infer<typeof updateInvoiceSchema>

