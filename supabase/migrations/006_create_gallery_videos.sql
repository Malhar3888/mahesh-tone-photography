-- 006_create_gallery_videos.sql
-- YouTube showcase videos managed through the Admin Panel

CREATE TABLE IF NOT EXISTS public.gallery_videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  youtube_url TEXT NOT NULL,
  youtube_video_id TEXT NOT NULL CHECK (youtube_video_id ~ '^[A-Za-z0-9_-]{11}$'),
  thumbnail_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_gallery_videos_updated_at ON public.gallery_videos;
CREATE TRIGGER trg_gallery_videos_updated_at
  BEFORE UPDATE ON public.gallery_videos
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
