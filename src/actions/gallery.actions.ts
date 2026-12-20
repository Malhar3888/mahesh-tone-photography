"use server";

import { revalidatePath } from "next/cache";
import {
  createGalleryImageRecord,
  deleteGalleryImage,
  reorderGalleryImages,
  updateGalleryImage,
} from "@/services/gallery.service";
import {
  createVideo,
  deleteVideo,
  reorderVideos,
  updateVideo,
} from "@/services/video.service";
import type { ActionResult, GalleryImage, GalleryVideo } from "@/types/database";
import {
  galleryImageCreateSchema,
  galleryImageUpdateSchema,
  galleryReorderSchema,
  videoSchema,
  videoUpdateSchema,
} from "@/validations/gallery.schema";

export async function createGalleryImageAction(
  values: unknown
): Promise<ActionResult<GalleryImage>> {
  if (typeof values !== "object" || values === null) {
    return { success: false, error: "Invalid image payload." };
  }

  const raw = values as Record<string, unknown>;
  const parsed = galleryImageCreateSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please check the image details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const imageUrl = typeof raw.image_url === "string" ? raw.image_url : "";
  const storagePath =
    typeof raw.storage_path === "string" ? raw.storage_path : "";

  if (!imageUrl || !storagePath) {
    return {
      success: false,
      error: "Image file upload is required before saving.",
    };
  }

  try {
    const created = await createGalleryImageRecord({
      ...parsed.data,
      image_url: imageUrl,
      storage_path: storagePath,
    });
    revalidatePath("/");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/gallery");
    return { success: true, data: created };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to save image.",
    };
  }
}

export async function updateGalleryImageAction(
  values: unknown
): Promise<ActionResult<GalleryImage>> {
  const parsed = galleryImageUpdateSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please check the image fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = await updateGalleryImage(parsed.data);
    revalidatePath("/");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/gallery");
    return { success: true, data: updated };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update image.",
    };
  }
}

export async function deleteGalleryImageAction(
  id: string
): Promise<ActionResult<{ storageDeleted: boolean }>> {
  try {
    const result = await deleteGalleryImage(id);
    revalidatePath("/");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/gallery");
    return { success: true, data: result };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to delete image.",
    };
  }
}

export async function reorderGalleryImagesAction(
  values: unknown
): Promise<ActionResult> {
  const parsed = galleryReorderSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, error: "Invalid reorder payload." };
  }

  try {
    await reorderGalleryImages(parsed.data.items);
    revalidatePath("/");
    revalidatePath("/admin/gallery");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to reorder images.",
    };
  }
}

export async function createVideoAction(
  values: unknown
): Promise<ActionResult<GalleryVideo>> {
  const parsed = videoSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please check the YouTube URL and video details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const created = await createVideo(parsed.data);
    revalidatePath("/");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/videos");
    return { success: true, data: created };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to add video.",
    };
  }
}

export async function updateVideoAction(
  values: unknown
): Promise<ActionResult<GalleryVideo>> {
  const parsed = videoUpdateSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please check the video details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = await updateVideo(parsed.data);
    revalidatePath("/");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/videos");
    return { success: true, data: updated };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update video.",
    };
  }
}

export async function deleteVideoAction(id: string): Promise<ActionResult> {
  try {
    await deleteVideo(id);
    revalidatePath("/");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/videos");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to delete video.",
    };
  }
}

export async function reorderVideosAction(
  values: unknown
): Promise<ActionResult> {
  const parsed = galleryReorderSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, error: "Invalid reorder payload." };
  }

  try {
    await reorderVideos(parsed.data.items);
    revalidatePath("/");
    revalidatePath("/admin/videos");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to reorder videos.",
    };
  }
}
