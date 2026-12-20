import { z } from "zod";
import { GALLERY_CATEGORIES } from "@/types/database";
import { extractYouTubeVideoId } from "@/lib/youtube";

export const galleryImageCreateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Image title is required.")
    .max(150, "Title cannot exceed 150 characters."),
  description: z
    .string()
    .trim()
    .max(500, "Description cannot exceed 500 characters.")
    .optional()
    .or(z.literal("")),
  category: z.enum(GALLERY_CATEGORIES),
  alt_text: z
    .string()
    .trim()
    .min(2, "Alt text is required for accessibility and SEO.")
    .max(200, "Alt text cannot exceed 200 characters."),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(true),
  display_order: z.coerce.number().int().min(0).default(0),
});

export const galleryImageUpdateSchema = galleryImageCreateSchema.extend({
  id: z.string().uuid("Invalid image ID."),
});

export const galleryReorderSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().uuid(),
        display_order: z.number().int().min(0),
      })
    )
    .min(1),
});

export const videoSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Video title is required.")
    .max(160, "Video title cannot exceed 160 characters."),
  description: z
    .string()
    .trim()
    .max(600, "Description cannot exceed 600 characters.")
    .optional()
    .or(z.literal("")),
  youtube_url: z
    .string()
    .trim()
    .url("Please enter a valid YouTube URL.")
    .refine(
      (url) => extractYouTubeVideoId(url) !== null,
      "Please provide a valid YouTube watch, share, embed, or shorts link."
    ),
  thumbnail_url: z
    .string()
    .trim()
    .url("Thumbnail must be a valid URL.")
    .optional()
    .or(z.literal("")),
  display_order: z.coerce.number().int().min(0).default(0),
  is_published: z.boolean().default(true),
});

export const videoUpdateSchema = videoSchema.extend({
  id: z.string().uuid("Invalid video ID."),
});

export type GalleryImageCreateInput = z.infer<typeof galleryImageCreateSchema>;
export type GalleryImageUpdateInput = z.infer<typeof galleryImageUpdateSchema>;
export type VideoInput = z.infer<typeof videoSchema>;
export type VideoUpdateInput = z.infer<typeof videoUpdateSchema>;
