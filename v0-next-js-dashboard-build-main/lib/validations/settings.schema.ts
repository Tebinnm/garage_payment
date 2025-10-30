import { z } from "zod"

// Settings form validation schemas

// General Settings Schema
export const generalSettingsSchema = z.object({
  firstName: z
    .string()
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must be less than 50 characters")
    .trim(),
  lastName: z
    .string()
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must be less than 50 characters")
    .trim(),
  email: z
    .string()
    .email("Please enter a valid email address")
    .toLowerCase()
    .trim(),
  phone: z
    .string()
    .optional()
    .refine((val) => !val || /^[\+]?[1-9][\d]{0,15}$/.test(val), {
      message: "Please enter a valid phone number"
    }),
  company: z
    .string()
    .max(100, "Company name must be less than 100 characters")
    .trim()
    .optional(),
  timezone: z
    .string()
    .min(1, "Please select a timezone"),
  language: z
    .string()
    .min(1, "Please select a language"),
})

// Notification Settings Schema
export const notificationSettingsSchema = z.object({
  emailNotifications: z.boolean(),
  pushNotifications: z.boolean(),
  smsNotifications: z.boolean(),
  marketingEmails: z.boolean(),
  securityAlerts: z.boolean(),
  systemUpdates: z.boolean(),
  paymentReminders: z.boolean(),
  invoiceAlerts: z.boolean(),
})

// Security Settings Schema
export const securitySettingsSchema = z.object({
  currentPassword: z
    .string()
    .min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    ),
  confirmPassword: z
    .string()
    .min(8, "Password confirmation is required"),
  twoFactorEnabled: z.boolean(),
  sessionTimeout: z
    .number()
    .min(5, "Session timeout must be at least 5 minutes")
    .max(480, "Session timeout must be less than 8 hours"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
})

// System Preferences Schema
export const systemPreferencesSchema = z.object({
  autoSave: z.boolean(),
  dataExport: z.boolean(),
  analytics: z.boolean(),
  darkMode: z.enum(["light", "dark", "system"]),
  compactMode: z.boolean(),
  animations: z.boolean(),
  soundEffects: z.boolean(),
  keyboardShortcuts: z.boolean(),
})

// Branch Configuration Schema
export const branchConfigSchema = z.object({
  branchId: z
    .string()
    .min(1, "Please select a branch"),
  individualUsers: z
    .number()
    .min(1, "Individual users must be at least 1")
    .max(1000, "Individual users must be less than 1000"),
  additionalBranches: z
    .number()
    .min(0, "Additional branches cannot be negative")
    .max(100, "Additional branches must be less than 100"),
  billingType: z.enum(["monthly", "yearly"], {
    required_error: "Please select a billing type",
  }),
  selectedBands: z
    .array(z.object({
      bandId: z.string(),
      bandName: z.string(),
      reservedSeats: z.number().min(0),
      pricePerSeat: z.number().min(0),
      isSelected: z.boolean(),
    }))
    .min(1, "Please select at least one band"),
})

// Combined Settings Schema
export const settingsSchema = z.object({
  general: generalSettingsSchema,
  notifications: notificationSettingsSchema,
  security: securitySettingsSchema.optional(),
  system: systemPreferencesSchema,
  branchConfig: branchConfigSchema.optional(),
})

// Type inference
export type GeneralSettingsData = z.infer<typeof generalSettingsSchema>
export type NotificationSettingsData = z.infer<typeof notificationSettingsSchema>
export type SecuritySettingsData = z.infer<typeof securitySettingsSchema>
export type SystemPreferencesData = z.infer<typeof systemPreferencesSchema>
export type BranchConfigData = z.infer<typeof branchConfigSchema>
export type SettingsData = z.infer<typeof settingsSchema>
