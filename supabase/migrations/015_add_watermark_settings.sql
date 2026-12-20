-- 015_add_watermark_settings.sql
-- Add configurable gallery watermark settings to site_settings

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS watermark_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS watermark_text TEXT DEFAULT 'Mahesh Tone Photography';

UPDATE public.site_settings
SET
  watermark_enabled = FALSE,
  watermark_text = COALESCE(watermark_text, 'Mahesh Tone Photography');
