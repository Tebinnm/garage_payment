import { z } from "zod"

// Filter and search validation schemas

// Date Range Filter Schema
export const dateRangeSchema = z.object({
  startDate: z
    .string()
    .min(1, "Start date is required")
    .refine((date) => !isNaN(Date.parse(date)), {
      message: "Please enter a valid start date",
    }),
  endDate: z
    .string()
    .min(1, "End date is required")
    .refine((date) => !isNaN(Date.parse(date)), {
      message: "Please enter a valid end date",
    }),
}).refine((data) => {
  const start = new Date(data.startDate)
  const end = new Date(data.endDate)
  return end >= start
}, {
  message: "End date must be on or after start date",
  path: ["endDate"],
})

// Status Filter Schema
export const statusFilterSchema = z.object({
  status: z.enum([
    "all-status",
    "active", 
    "inactive",
    "pending",
    "completed",
    "failed",
    "cancelled",
    "overdue",
    "paid"
  ]),
})

// Role Filter Schema
export const roleFilterSchema = z.object({
  role: z.enum([
    "all-roles",
    "admin",
    "manager", 
    "user"
  ]),
})

// Branch Filter Schema
export const branchFilterSchema = z.object({
  branch: z.string().optional(),
})

// Search Schema
export const searchSchema = z.object({
  searchTerm: z
    .string()
    .max(100, "Search term must be less than 100 characters")
    .optional(),
})

// Pagination Schema
export const paginationSchema = z.object({
  page: z
    .number()
    .min(1, "Page must be at least 1")
    .max(1000, "Page must be less than 1000"),
  limit: z
    .number()
    .min(1, "Limit must be at least 1")
    .max(100, "Limit must be less than 100"),
  sortBy: z.string().optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
})

// Combined Filter Schema
export const filterSchema = z.object({
  dateRange: dateRangeSchema.optional(),
  status: statusFilterSchema.optional(),
  role: roleFilterSchema.optional(),
  branch: branchFilterSchema.optional(),
  search: searchSchema.optional(),
  pagination: paginationSchema.optional(),
})

// Invoice Filters Schema
export const invoiceFiltersSchema = z.object({
  searchTerm: z.string().optional(),
  statusFilter: z.enum([
    "all-status",
    "pending",
    "paid", 
    "overdue",
    "cancelled"
  ]).optional(),
  dateFilter: z.enum([
    "all-time",
    "today",
    "this-week",
    "this-month",
    "last-month",
    "this-year",
    "custom"
  ]).optional(),
  branchFilter: z.string().optional(),
  amountRange: z.object({
    min: z.number().min(0).optional(),
    max: z.number().min(0).optional(),
  }).optional(),
})

// Payment Filters Schema
export const paymentFiltersSchema = z.object({
  searchTerm: z.string().optional(),
  statusFilter: z.enum([
    "all-status",
    "completed",
    "pending",
    "failed",
    "refunded"
  ]).optional(),
  dateFilter: z.enum([
    "all-time",
    "today",
    "this-week", 
    "this-month",
    "last-month",
    "this-year",
    "custom"
  ]).optional(),
  branchFilter: z.string().optional(),
  paymentMethod: z.enum([
    "all-methods",
    "card",
    "cash",
    "bank_transfer",
    "online"
  ]).optional(),
  amountRange: z.object({
    min: z.number().min(0).optional(),
    max: z.number().min(0).optional(),
  }).optional(),
})

// User Filters Schema
export const userFiltersSchema = z.object({
  searchTerm: z.string().optional(),
  roleFilter: z.enum([
    "all-roles",
    "admin",
    "manager",
    "user"
  ]).optional(),
  statusFilter: z.enum([
    "all-status",
    "active",
    "inactive"
  ]).optional(),
  branchFilter: z.string().optional(),
  dateRange: dateRangeSchema.optional(),
})

// Report Filters Schema
export const reportFiltersSchema = z.object({
  reportType: z.enum([
    "revenue",
    "payments",
    "users",
    "branches",
    "invoices"
  ]),
  dateRange: dateRangeSchema,
  groupBy: z.enum([
    "day",
    "week", 
    "month",
    "quarter",
    "year"
  ]).optional(),
  branchFilter: z.string().optional(),
  format: z.enum(["pdf", "excel", "csv"]).optional(),
})

// Type inference
export type DateRangeData = z.infer<typeof dateRangeSchema>
export type StatusFilterData = z.infer<typeof statusFilterSchema>
export type RoleFilterData = z.infer<typeof roleFilterSchema>
export type BranchFilterData = z.infer<typeof branchFilterSchema>
export type SearchData = z.infer<typeof searchSchema>
export type PaginationData = z.infer<typeof paginationSchema>
export type FilterData = z.infer<typeof filterSchema>
export type InvoiceFiltersData = z.infer<typeof invoiceFiltersSchema>
export type PaymentFiltersData = z.infer<typeof paymentFiltersSchema>
export type UserFiltersData = z.infer<typeof userFiltersSchema>
export type ReportFiltersData = z.infer<typeof reportFiltersSchema>
