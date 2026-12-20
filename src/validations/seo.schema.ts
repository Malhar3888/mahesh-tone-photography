import { z } from "zod";
import { SEO_PAGE_KEYS } from "@/types/database";

const optionalUrl = z
  .string()
  .trim()
  .url("Please enter a valid URL starting with https:// or http://.")
  .optional()
  .or(z.literal(""));

export const seoMetadataSchema = z.object({
  page_key: z.enum(SEO_PAGE_KEYS),
  seo_title: z
    .string()
    .trim()
    .min(10, "SEO title should be at least 10 characters.")
    .max(120, "SEO title cannot exceed 120 characters."),
  meta_description: z
    .string()
    .trim()
    .min(30, "Meta description should be at least 30 characters.")
    .max(320, "Meta description cannot exceed 320 characters."),
  canonical_url: optionalUrl,
  og_title: z.string().trim().max(120).optional().or(z.literal("")),
  og_description: z.string().trim().max(320).optional().or(z.literal("")),
  og_image_url: optionalUrl,
  keywords: z.string().trim().max(500).optional().or(z.literal("")),
  robots_index: z.boolean().default(true),
  robots_follow: z.boolean().default(true),
});

export const globalSeoSettingsSchema = z.object({
  business_description: z.string().trim().max(600).optional().or(z.literal("")),
  default_og_image_url: optionalUrl,
});

export const blogPostSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Article title must be at least 5 characters.")
    .max(180),
  slug: z
    .string()
    .trim()
    .min(3, "Slug must be at least 3 characters.")
    .max(160)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug may only contain lowercase letters, numbers, and hyphens."
    ),
  excerpt: z.string().trim().max(400).optional().or(z.literal("")),
  content: z
    .string()
    .trim()
    .min(40, "Article content must be at least 40 characters.")
    .max(20000),
  cover_image_url: optionalUrl,
  cover_image_alt: z.string().trim().max(200).optional().or(z.literal("")),
  category: z.string().trim().max(80).optional().or(z.literal("")),
  seo_title: z.string().trim().max(120).optional().or(z.literal("")),
  seo_description: z.string().trim().max(320).optional().or(z.literal("")),
  is_published: z.boolean().default(false),
});

export const blogPostUpdateSchema = blogPostSchema.extend({
  id: z.string().uuid("Invalid blog post ID."),
});

export type SeoMetadataInput = z.infer<typeof seoMetadataSchema>;
export type GlobalSeoSettingsInput = z.infer<typeof globalSeoSettingsSchema>;
export type BlogPostInput = z.infer<typeof blogPostSchema>;
export type BlogPostUpdateInput = z.infer<typeof blogPostUpdateSchema>;
