import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import {
  extractYouTubeVideoId,
  getYouTubeThumbnailUrl,
  normalizeYouTubeUrl,
} from "@/lib/youtube";
import { requireAdmin } from "@/services/auth.service";
import type { GalleryVideo } from "@/types/database";
import type { VideoInput, VideoUpdateInput } from "@/validations/gallery.schema";

export async function getPublishedVideos(): Promise<GalleryVideo[]> {
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    return [];
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("gallery_videos")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !data) {
      return [];
    }

    return data as GalleryVideo[];
  } catch {
    return [];
  }
}

export async function getAllVideosForAdmin(): Promise<GalleryVideo[]> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("gallery_videos")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data as GalleryVideo[]) ?? [];
}

export async function createVideo(input: VideoInput): Promise<GalleryVideo> {
  const { supabase } = await requireAdmin();

  const videoId = extractYouTubeVideoId(input.youtube_url);
  if (!videoId) {
    throw new Error("Invalid YouTube URL.");
  }

  const { data, error } = await supabase
    .from("gallery_videos")
    .insert({
      title: input.title,
      description: input.description || null,
      youtube_url: normalizeYouTubeUrl(videoId),
      youtube_video_id: videoId,
      thumbnail_url: input.thumbnail_url || getYouTubeThumbnailUrl(videoId),
      display_order: input.display_order,
      is_published: input.is_published,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as GalleryVideo;
}

export async function updateVideo(input: VideoUpdateInput): Promise<GalleryVideo> {
  const { supabase } = await requireAdmin();

  const videoId = extractYouTubeVideoId(input.youtube_url);
  if (!videoId) {
    throw new Error("Invalid YouTube URL.");
  }

  const { data, error } = await supabase
    .from("gallery_videos")
    .update({
      title: input.title,
      description: input.description || null,
      youtube_url: normalizeYouTubeUrl(videoId),
      youtube_video_id: videoId,
      thumbnail_url: input.thumbnail_url || getYouTubeThumbnailUrl(videoId),
      display_order: input.display_order,
      is_published: input.is_published,
    })
    .eq("id", input.id)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as GalleryVideo;
}

export async function deleteVideo(id: string): Promise<void> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("gallery_videos").delete().eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function reorderVideos(
  items: Array<{ id: string; display_order: number }>
): Promise<void> {
  const { supabase } = await requireAdmin();

  await Promise.all(
    items.map(async (item) => {
      const { error } = await supabase
        .from("gallery_videos")
        .update({ display_order: item.display_order })
        .eq("id", item.id);
      if (error) throw new Error(error.message);
    })
  );
}
