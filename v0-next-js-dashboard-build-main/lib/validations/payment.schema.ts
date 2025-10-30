import { z } from "zod"

// Payment form validation schema
export const paymentSchema = z.object({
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
  bandType: z.enum(["Basic", "Standard", "Premium", "Enterprise"], {
    required_error: "Please select a band type",
  }),
  branch: z
    .string()
    .min(1, "Please select a branch")
    .refine((val) => val !== "none", {
      message: "Please select a valid branch",
    }),
  paymentMethod: z.enum(["card", "cash", "bank_transfer", "online"], {
    required_error: "Please select a payment method",
  }),
  status: z.enum(["completed", "pending", "failed", "refunded"], {
    required_error: "Please select a status",
  }),
  date: z
    .string()
    .min(1, "Payment date is required")
    .refine((date) => !isNaN(Date.parse(date)), {
      message: "Please enter a valid date",
    })
    .refine(
      (date) => {
        const paymentDate = new Date(date)
        const today = new Date()
        today.setHours(23, 59, 59, 999)
        return paymentDate <= today
      },
      {
        message: "Payment date cannot be in the future",
      }
    ),
})

// For creating new payments
export const createPaymentSchema = paymentSchema

// For updating existing payments
export const updatePaymentSchema = paymentSchema.extend({
  id: z.number(),
})

// Type inference
export type PaymentFormData = z.infer<typeof paymentSchema>
export type CreatePaymentFormData = z.infer<typeof createPaymentSchema>
export type UpdatePaymentFormData = z.infer<typeof updatePaymentSchema>

