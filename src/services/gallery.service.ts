import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/services/auth.service";
import {
  GALLERY_CATEGORIES,
  type GalleryCategory,
  type GalleryImage,
} from "@/types/database";
import type { GalleryImageUpdateInput } from "@/validations/gallery.schema";

function normalizeGalleryCategory(raw: string): GalleryCategory {
  if (
    (GALLERY_CATEGORIES as readonly string[]).includes(raw)
  ) {
    return raw as GalleryCategory;
  }
  return "Other Ceremonies";
}

function normalizeGalleryRows(rows: GalleryImage[]): GalleryImage[] {
  return rows.map((row) => ({
    ...row,
    category: normalizeGalleryCategory(row.category),
  }));
}

export async function getPublishedGalleryImages(
  category?: GalleryCategory
): Promise<GalleryImage[]> {
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    return [];
  }

  try {
    const supabase = await createClient();
    let query = supabase
      .from("gallery_images")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (category) {
      query = query.eq("category", category);
    }

    const { data, error } = await query;
    if (error || !data) {
      return [];
    }

    return normalizeGalleryRows(data as GalleryImage[]);
  } catch {
    return [];
  }
}

export async function getAllGalleryImagesForAdmin(): Promise<GalleryImage[]> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("gallery_images")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return normalizeGalleryRows((data as GalleryImage[]) ?? []);
}

export async function createGalleryImageRecord(input: {
  title: string;
  description?: string | null;
  image_url: string;
  storage_path: string;
  category: GalleryCategory;
  alt_text: string;
  display_order: number;
  is_featured: boolean;
  is_published: boolean;
}): Promise<GalleryImage> {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("gallery_images")
    .insert({
      title: input.title,
      description: input.description || null,
      image_url: input.image_url,
      storage_path: input.storage_path,
      category: input.category,
      alt_text: input.alt_text,
      display_order: input.display_order,
      is_featured: input.is_featured,
      is_published: input.is_published,
    })
    .select("*")
    .single();

  if (error) {
    if (error.message.includes("gallery_images_category_check")) {
      throw new Error(
        "Database category constraint needs migration 016_replace_family_occasions_with_pre_wedding.sql to support Pre-Wedding."
      );
    }
    throw new Error(error.message);
  }

  return data as GalleryImage;
}

export async function updateGalleryImage(
  input: GalleryImageUpdateInput
): Promise<GalleryImage> {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("gallery_images")
    .update({
      title: input.title,
      description: input.description || null,
      category: input.category,
      alt_text: input.alt_text,
      display_order: input.display_order,
      is_featured: input.is_featured,
      is_published: input.is_published,
    })
    .eq("id", input.id)
    .select("*")
    .single();

  if (error) {
    if (error.message.includes("gallery_images_category_check")) {
      throw new Error(
        "Database category constraint needs migration 016_replace_family_occasions_with_pre_wedding.sql to support Pre-Wedding."
      );
    }
    throw new Error(error.message);
  }

  return data as GalleryImage;
}

export async function deleteGalleryImage(id: string): Promise<{
  storageDeleted: boolean;
}> {
  const { supabase } = await requireAdmin();

  const { data: existing, error: fetchError } = await supabase
    .from("gallery_images")
    .select("id, storage_path")
    .eq("id", id)
    .single();

  if (fetchError || !existing) {
    throw new Error("Gallery image not found.");
  }

  const { error: deleteError } = await supabase
    .from("gallery_images")
    .delete()
    .eq("id", id);

  if (deleteError) {
    throw new Error(deleteError.message);
  }

  let storageDeleted = true;
  if (existing.storage_path) {
    const { error: storageError } = await supabase.storage
      .from("gallery")
      .remove([existing.storage_path]);

    if (storageError) {
      storageDeleted = false;
      console.error("Failed to remove storage object:", storageError.message);
    }
  }

  return { storageDeleted };
}

export async function reorderGalleryImages(
  items: Array<{ id: string; display_order: number }>
): Promise<void> {
  const { supabase } = await requireAdmin();

  await Promise.all(
    items.map(async (item) => {
      const { error } = await supabase
        .from("gallery_images")
        .update({ display_order: item.display_order })
        .eq("id", item.id);
      if (error) throw new Error(error.message);
    })
  );
}
