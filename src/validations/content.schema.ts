import { z } from "zod";

export const websiteContentSchema = z.object({
  section_key: z.enum(["home", "about", "services", "gallery", "contact"]),
  title: z
    .string()
    .trim()
    .min(1, "Section title is required.")
    .max(200, "Title cannot exceed 200 characters."),
  subtitle: z
    .string()
    .trim()
    .max(250, "Subtitle cannot exceed 250 characters.")
    .optional()
    .or(z.literal("")),
  description: z
    .string()
    .trim()
    .max(3000, "Description cannot exceed 3000 characters.")
    .optional()
    .or(z.literal("")),
  image_url: z
    .string()
    .trim()
    .url("Must be a valid URL.")
    .optional()
    .or(z.literal("")),
  button_text: z
    .string()
    .trim()
    .max(80, "Button text cannot exceed 80 characters.")
    .optional()
    .or(z.literal("")),
  button_link: z
    .string()
    .trim()
    .max(250, "Button link cannot exceed 250 characters.")
    .optional()
    .or(z.literal("")),
  is_published: z.boolean().default(true),
});

export const serviceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Service title is required.")
    .max(120, "Service title cannot exceed 120 characters."),
  description: z
    .string()
    .trim()
    .min(3, "Service description is required.")
    .max(500, "Description cannot exceed 500 characters."),
  image_url: z
    .string()
    .trim()
    .url("Must be a valid image URL.")
    .optional()
    .or(z.literal("")),
  storage_path: z.string().trim().optional().or(z.literal("")),
  display_order: z.coerce.number().int().min(0).default(0),
  is_published: z.boolean().default(true),
});

export const serviceUpdateSchema = serviceSchema.extend({
  id: z.string().uuid("Invalid service ID."),
});

export type WebsiteContentInput = z.infer<typeof websiteContentSchema>;
export type ServiceInput = z.infer<typeof serviceSchema>;
export type ServiceUpdateInput = z.infer<typeof serviceUpdateSchema>;
