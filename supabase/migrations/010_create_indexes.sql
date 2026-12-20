-- 010_create_indexes.sql
-- Performance indexes for inquiries, gallery, videos, and services

CREATE INDEX IF NOT EXISTS idx_inquiries_created_at
  ON public.inquiries (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_inquiries_status
  ON public.inquiries (status);

CREATE INDEX IF NOT EXISTS idx_inquiries_mobile_number
  ON public.inquiries (mobile_number);

CREATE INDEX IF NOT EXISTS idx_inquiries_is_read
  ON public.inquiries (is_read)
  WHERE is_read = FALSE;

CREATE INDEX IF NOT EXISTS idx_gallery_images_published_order
  ON public.gallery_images (is_published, display_order ASC, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_gallery_images_category
  ON public.gallery_images (category, display_order ASC);

CREATE INDEX IF NOT EXISTS idx_gallery_videos_published_order
  ON public.gallery_videos (is_published, display_order ASC, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_services_published_order
  ON public.services (is_published, display_order ASC);
