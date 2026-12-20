import { z } from "zod";
import { INQUIRY_STATUSES } from "@/types/database";

const mobileRegex = /^[+]?[\d\s\-()]{8,20}$/;

export const inquirySchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(120, "Name cannot exceed 120 characters."),
  mobile_number: z
    .string()
    .trim()
    .regex(mobileRegex, "Please enter a valid mobile number."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .optional()
    .or(z.literal("")),
  event_type: z
    .string()
    .trim()
    .max(100, "Event type cannot exceed 100 characters.")
    .optional()
    .or(z.literal("")),
  event_date: z
    .string()
    .trim()
    .refine(
      (val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val),
      "Please enter a valid event date."
    )
    .optional()
    .or(z.literal("")),
  event_venue: z
    .string()
    .trim()
    .max(200, "Venue cannot exceed 200 characters.")
    .optional()
    .or(z.literal("")),
  message: z
    .string()
    .trim()
    .max(2000, "Message cannot exceed 2000 characters.")
    .optional()
    .or(z.literal("")),
  // Honeypot anti-spam field (must remain empty)
  website: z.string().max(0, "Spam detected.").optional().or(z.literal("")),
});

export const updateInquiryStatusSchema = z.object({
  id: z.string().uuid("Invalid inquiry ID."),
  status: z.enum(INQUIRY_STATUSES),
  is_read: z.boolean().optional(),
});

export type InquiryInput = z.infer<typeof inquirySchema>;
export type UpdateInquiryStatusInput = z.infer<typeof updateInquiryStatusSchema>;
