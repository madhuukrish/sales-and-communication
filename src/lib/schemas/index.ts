import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters.").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(180),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  companyName: z.string().trim().max(120).optional().or(z.literal("")),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password is too long."),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, "Invalid reset token."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  companyName: z.string().trim().max(120).optional().or(z.literal("")),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: z.string().min(8, "New password must be at least 8 characters.").max(128),
});

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(180),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  subject: z.string().trim().min(3, "Please enter a subject.").max(180),
  message: z.string().trim().min(10, "Please share a bit more detail (at least 10 characters).").max(3000),
});

export const createAppointmentSchema = z.object({
  serviceId: z.string().uuid("Please select a valid service."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)."),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format (HH:MM)."),
  timezone: z.string().trim().max(64).default("UTC"),
  customerNotes: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const adminCreateAppointmentSchema = createAppointmentSchema.extend({
  customerId: z.string().uuid("Please select a customer."),
  status: z.enum(["pending", "confirmed", "completed", "cancelled", "no_show"]).default("confirmed"),
  adminNotes: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const updateAppointmentSchema = z.object({
  status: z.enum(["pending", "confirmed", "completed", "cancelled", "no_show"]).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  startTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  customerNotes: z.string().trim().max(1000).optional(),
  adminNotes: z.string().trim().max(1000).optional(),
});

export const customerUpsertSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  email: z.string().trim().email("Valid email is required.").max(180),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  companyName: z.string().trim().max(120).optional().or(z.literal("")),
  status: z.enum(["active", "inactive", "lead"]).default("active"),
  password: z.string().min(8).max(128).optional().or(z.literal("")),
});

export const customerNoteSchema = z.object({
  note: z.string().trim().min(2, "Note cannot be empty.").max(2000),
});

export const serviceUpsertSchema = z.object({
  name: z.string().trim().min(2, "Service name is required.").max(140),
  slug: z.string().trim().max(160).optional().or(z.literal("")),
  category: z.string().trim().min(2).max(80).default("Consulting"),
  shortDescription: z.string().trim().min(10, "Short description is required.").max(320),
  description: z.string().trim().min(20, "Full description is required.").max(5000),
  deliverables: z.array(z.string().trim().min(1).max(200)).max(12).default([]),
  durationMinutes: z.coerce.number().int().min(15).max(480),
  priceDollars: z.union([z.coerce.number().min(0).max(1000000), z.literal(""), z.null()]).optional(),
  currency: z.string().trim().min(3).max(3).default("USD"),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const businessHoursItemSchema = z.object({
  dayOfWeek: z.coerce.number().int().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  isOpen: z.boolean(),
});

export const blockedDateSchema = z.object({
  blockedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid date."),
  reason: z.string().trim().min(2, "Please enter a reason.").max(160),
});

export const appSettingsSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  businessEmail: z.string().trim().email().max(180),
  businessPhone: z.string().trim().max(40),
  businessAddress: z.string().trim().max(240),
  slotIntervalMinutes: z.coerce.number().int().min(15).max(120),
  bufferMinutes: z.coerce.number().int().min(0).max(60),
  minLeadHours: z.coerce.number().int().min(0).max(168),
  cancellationWindowHours: z.coerce.number().int().min(0).max(168),
  defaultBookingStatus: z.enum(["pending", "confirmed"]),
  timezone: z.string().trim().min(1).max(64),
});

export function getFirstZodError(error: z.ZodError) {
  return error.issues[0]?.message || "Please check your input and try again.";
}
