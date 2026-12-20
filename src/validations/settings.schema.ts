import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .url("Please enter a valid URL starting with https:// or http://.")
  .optional()
  .or(z.literal(""));

const optionalGoogleMapsEmbedUrl = z
  .string()
  .trim()
  .url("Please enter a valid Google Maps embed URL.")
  .refine((val) => {
    try {
      const parsed = new URL(val);
      return (
        parsed.protocol === "https:" &&
        (parsed.hostname === "www.google.com" ||
          parsed.hostname === "maps.google.com" ||
          parsed.hostname === "google.com")
      );
    } catch {
      return false;
    }
  }, "Embed URL must use https:// from Google Maps.")
  .optional()
  .or(z.literal(""));

export const siteSettingsSchema = z.object({
  business_name: z
    .string()
    .trim()
    .min(2, "Business name is required.")
    .max(150),
  owner_name: z.string().trim().min(2, "Owner name is required.").max(120),
  tagline: z.string().trim().min(2, "Tagline is required.").max(250),
  experience_years: z.coerce.number().int().min(0).max(100),
  location: z.string().trim().min(2, "Location is required.").max(200),
  mobile_number: z
    .string()
    .trim()
    .max(30, "Mobile number is too long.")
    .optional()
    .or(z.literal("")),
  whatsapp_number: z
    .string()
    .trim()
    .max(30, "WhatsApp number is too long.")
    .optional()
    .or(z.literal("")),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .optional()
    .or(z.literal("")),
  address: z.string().trim().max(400).optional().or(z.literal("")),
  google_maps_url: optionalUrl,
  google_maps_embed_url: optionalGoogleMapsEmbedUrl,
  logo_url: optionalUrl,
  hero_image_url: optionalUrl,
  about_image_url: optionalUrl,
  instagram_url: optionalUrl,
  facebook_url: optionalUrl,
  youtube_url: optionalUrl,
  footer_text: z.string().trim().max(500).optional().or(z.literal("")),
  seo_title: z.string().trim().max(120).optional().or(z.literal("")),
  seo_description: z.string().trim().max(320).optional().or(z.literal("")),
  seo_keywords: z.string().trim().max(400).optional().or(z.literal("")),
  watermark_enabled: z.boolean().optional(),
  watermark_text: z.string().trim().max(120).optional().or(z.literal("")),
});

export const watermarkSettingsSchema = z.object({
  watermark_enabled: z.boolean(),
  watermark_text: z
    .string()
    .trim()
    .min(2, "Watermark text must be at least 2 characters.")
    .max(120, "Watermark text cannot exceed 120 characters.")
    .optional()
    .or(z.literal("")),
});

export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;
export type WatermarkSettingsInput = z.infer<typeof watermarkSettingsSchema>;
