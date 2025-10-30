import { z } from "zod"

// Branch form validation schema
export const branchSchema = z.object({
  name: z
    .string()
    .min(2, "Branch name must be at least 2 characters")
    .max(100, "Branch name must be less than 100 characters")
    .trim(),
  location: z
    .string()
    .min(3, "Location must be at least 3 characters")
    .max(200, "Location must be less than 200 characters")
    .trim(),
  status: z.enum(["active", "inactive"], {
    required_error: "Please select a status",
  }),
  capacity: z
    .number({
      required_error: "Capacity is required",
      invalid_type_error: "Capacity must be a number",
    })
    .int("Capacity must be a whole number")
    .positive("Capacity must be greater than 0")
    .max(10000, "Capacity must be less than 10,000")
    .optional(),
  revenue: z
    .number({
      invalid_type_error: "Revenue must be a number",
    })
    .nonnegative("Revenue cannot be negative")
    .max(10000000, "Revenue must be less than 10,000,000")
    .optional(),
  activeUsers: z
    .number({
      invalid_type_error: "Active users must be a number",
    })
    .int("Active users must be a whole number")
    .nonnegative("Active users cannot be negative")
    .max(1000, "Active users must be less than 1,000")
    .optional(),
})

// For creating new branches
export const createBranchSchema = branchSchema

// For updating existing branches
export const updateBranchSchema = branchSchema.extend({
  id: z.number(),
})

// Type inference
export type BranchFormData = z.infer<typeof branchSchema>
export type CreateBranchFormData = z.infer<typeof createBranchSchema>
export type UpdateBranchFormData = z.infer<typeof updateBranchSchema>

