-- 002_create_site_settings.sql
-- Global studio settings and contact information

CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name TEXT NOT NULL DEFAULT 'Mahesh Tone Photography',
  owner_name TEXT NOT NULL DEFAULT 'Mahesh Tone',
  tagline TEXT NOT NULL DEFAULT '28 years of experience, devoted to your memories',
  experience_years INTEGER NOT NULL DEFAULT 28 CHECK (experience_years >= 0),
  location TEXT NOT NULL DEFAULT 'Satara, Maharashtra, India',
  mobile_number TEXT,
  whatsapp_number TEXT,
  email TEXT,
  address TEXT,
  google_maps_url TEXT,
  google_maps_embed_url TEXT,
  logo_url TEXT,
  hero_image_url TEXT,
  about_image_url TEXT,
  instagram_url TEXT,
  facebook_url TEXT,
  youtube_url TEXT,
  footer_text TEXT,
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
