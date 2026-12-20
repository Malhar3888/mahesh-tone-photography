-- 001_create_admin_users.sql
-- Shared updated_at trigger helper and admin_users table

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_admin_users_updated_at ON public.admin_users;
CREATE TRIGGER trg_admin_users_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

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

-- 003_create_website_content.sql
-- Dynamic section copy and media for the five public website sections

CREATE TABLE IF NOT EXISTS public.website_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key TEXT NOT NULL UNIQUE CHECK (
    section_key IN ('home', 'about', 'services', 'gallery', 'contact')
  ),
  title TEXT,
  subtitle TEXT,
  description TEXT,
  image_url TEXT,
  button_text TEXT,
  button_link TEXT,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_website_content_updated_at ON public.website_content;
CREATE TRIGGER trg_website_content_updated_at
  BEFORE UPDATE ON public.website_content
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- 004_create_services.sql
-- Photography and videography services offered by the studio

CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT,
  storage_path TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_services_updated_at ON public.services;
CREATE TRIGGER trg_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- 005_create_gallery_images.sql
-- Portfolio photographs managed through the Admin Panel and Supabase Storage

CREATE TABLE IF NOT EXISTS public.gallery_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN ('Weddings', 'Engagements', 'Pre-Wedding', 'Other Ceremonies')
  ),
  alt_text TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_gallery_images_updated_at ON public.gallery_images;
CREATE TRIGGER trg_gallery_images_updated_at
  BEFORE UPDATE ON public.gallery_images
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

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

-- 007_create_inquiries.sql
-- Customer contact inquiries submitted via the public website

CREATE TABLE IF NOT EXISTS public.inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  mobile_number TEXT NOT NULL CHECK (char_length(trim(mobile_number)) >= 8),
  email TEXT,
  event_type TEXT,
  event_date DATE,
  event_venue TEXT,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (
    status IN ('new', 'read', 'contacted', 'completed', 'archived')
  ),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 008_enable_rls_policies.sql
-- Row Level Security policies and non-recursive admin authorization helper

CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE id = auth.uid()
      AND is_active = TRUE
  );
$$;

REVOKE ALL ON FUNCTION public.is_active_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_active_admin() TO authenticated;

-- Explicit schema & table grants for Supabase anon/authenticated roles (RLS enforces row access)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.site_settings, public.website_content, public.services, public.gallery_images, public.gallery_videos TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_settings, public.website_content, public.services, public.gallery_images, public.gallery_videos TO authenticated;
GRANT SELECT, UPDATE ON public.admin_users TO authenticated;
GRANT INSERT ON public.inquiries TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.inquiries TO authenticated;

-- Enable RLS on every application table
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

-- 1. admin_users
DROP POLICY IF EXISTS "Admins can view own admin record" ON public.admin_users;
CREATE POLICY "Admins can view own admin record"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (id = auth.uid() AND is_active = TRUE);

DROP POLICY IF EXISTS "Active admins can view all admin users" ON public.admin_users;
CREATE POLICY "Active admins can view all admin users"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

DROP POLICY IF EXISTS "Active admins can update own profile" ON public.admin_users;
CREATE POLICY "Active admins can update own profile"
  ON public.admin_users
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid() AND public.is_active_admin())
  WITH CHECK (id = auth.uid() AND is_active = TRUE);

-- 2. site_settings
DROP POLICY IF EXISTS "Public can read site settings" ON public.site_settings;
CREATE POLICY "Public can read site settings"
  ON public.site_settings
  FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Active admins can manage site settings" ON public.site_settings;
CREATE POLICY "Active admins can manage site settings"
  ON public.site_settings
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- 3. website_content
DROP POLICY IF EXISTS "Public can read published website content" ON public.website_content;
CREATE POLICY "Public can read published website content"
  ON public.website_content
  FOR SELECT
  TO anon, authenticated
  USING (is_published = TRUE);

DROP POLICY IF EXISTS "Active admins can manage website content" ON public.website_content;
CREATE POLICY "Active admins can manage website content"
  ON public.website_content
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- 4. services
DROP POLICY IF EXISTS "Public can read published services" ON public.services;
CREATE POLICY "Public can read published services"
  ON public.services
  FOR SELECT
  TO anon, authenticated
  USING (is_published = TRUE);

DROP POLICY IF EXISTS "Active admins can manage services" ON public.services;
CREATE POLICY "Active admins can manage services"
  ON public.services
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- 5. gallery_images
DROP POLICY IF EXISTS "Public can read published gallery images" ON public.gallery_images;
CREATE POLICY "Public can read published gallery images"
  ON public.gallery_images
  FOR SELECT
  TO anon, authenticated
  USING (is_published = TRUE);

DROP POLICY IF EXISTS "Active admins can manage gallery images" ON public.gallery_images;
CREATE POLICY "Active admins can manage gallery images"
  ON public.gallery_images
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- 6. gallery_videos
DROP POLICY IF EXISTS "Public can read published gallery videos" ON public.gallery_videos;
CREATE POLICY "Public can read published gallery videos"
  ON public.gallery_videos
  FOR SELECT
  TO anon, authenticated
  USING (is_published = TRUE);

DROP POLICY IF EXISTS "Active admins can manage gallery videos" ON public.gallery_videos;
CREATE POLICY "Active admins can manage gallery videos"
  ON public.gallery_videos
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- 7. inquiries
-- Public users may submit valid inquiries, but cannot read, update, or delete them.
DROP POLICY IF EXISTS "Public can insert valid inquiries" ON public.inquiries;
CREATE POLICY "Public can insert valid inquiries"
  ON public.inquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'new'
    AND is_read = FALSE
    AND char_length(trim(full_name)) >= 2
    AND char_length(trim(mobile_number)) >= 8
  );

DROP POLICY IF EXISTS "Active admins can read inquiries" ON public.inquiries;
CREATE POLICY "Active admins can read inquiries"
  ON public.inquiries
  FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

DROP POLICY IF EXISTS "Active admins can update inquiries" ON public.inquiries;
CREATE POLICY "Active admins can update inquiries"
  ON public.inquiries
  FOR UPDATE
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Active admins can delete inquiries" ON public.inquiries;
CREATE POLICY "Active admins can delete inquiries"
  ON public.inquiries
  FOR DELETE
  TO authenticated
  USING (public.is_active_admin());

-- Enable Supabase Realtime on inquiries (only admins receive rows via SELECT RLS)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime'
  ) AND NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'inquiries'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.inquiries;
  END IF;
END $$;

-- 009_storage_policies.sql
-- Create Supabase Storage buckets and access policies

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'gallery',
    'gallery',
    TRUE,
    10485760,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'branding',
    'branding',
    TRUE,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml']
  ),
  (
    'services',
    'services',
    TRUE,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'website-media',
    'website-media',
    TRUE,
    10485760,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DO $$
BEGIN
  DROP POLICY IF EXISTS "Public can view studio media" ON storage.objects;
  CREATE POLICY "Public can view studio media"
    ON storage.objects
    FOR SELECT
    TO anon, authenticated
    USING (bucket_id IN ('gallery', 'branding', 'services', 'website-media'));

  DROP POLICY IF EXISTS "Active admins can upload studio media" ON storage.objects;
  CREATE POLICY "Active admins can upload studio media"
    ON storage.objects
    FOR INSERT
    TO authenticated
    WITH CHECK (
      bucket_id IN ('gallery', 'branding', 'services', 'website-media')
      AND public.is_active_admin()
    );

  DROP POLICY IF EXISTS "Active admins can update studio media" ON storage.objects;
  CREATE POLICY "Active admins can update studio media"
    ON storage.objects
    FOR UPDATE
    TO authenticated
    USING (
      bucket_id IN ('gallery', 'branding', 'services', 'website-media')
      AND public.is_active_admin()
    )
    WITH CHECK (
      bucket_id IN ('gallery', 'branding', 'services', 'website-media')
      AND public.is_active_admin()
    );

  DROP POLICY IF EXISTS "Active admins can delete studio media" ON storage.objects;
  CREATE POLICY "Active admins can delete studio media"
    ON storage.objects
    FOR DELETE
    TO authenticated
    USING (
      bucket_id IN ('gallery', 'branding', 'services', 'website-media')
      AND public.is_active_admin()
    );
EXCEPTION
  WHEN insufficient_privilege THEN
    RAISE NOTICE 'Storage object policies require Storage UI or owner role: %', SQLERRM;
END $$;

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

-- 011_seed_initial_data.sql
-- Seed approved studio information, five website sections, and four services
-- Missing contact values remain NULL until configured by the administrator

INSERT INTO public.site_settings (
  business_name,
  owner_name,
  tagline,
  experience_years,
  location,
  mobile_number,
  whatsapp_number,
  email,
  address,
  google_maps_url,
  google_maps_embed_url,
  logo_url,
  hero_image_url,
  about_image_url,
  instagram_url,
  facebook_url,
  youtube_url,
  footer_text,
  seo_title,
  seo_description
)
SELECT
  'Mahesh Tone Photography',
  'Mahesh Tone',
  '28 years of experience, devoted to your memories',
  28,
  'Satara, Maharashtra, India',
  '8975222100',
  '8975222100',
  'tonedigitals.mahesh@gmail.com',
  '19/2A, Pantacha got, Karanje Turf Satara, Satara, Maharashtra 415001',
  'https://www.google.com/maps/place/Mahesh+Tone+Photography/@17.6895878,74.0009704,21z/data=!4m6!3m5!1s0x3bc2397ecf6f5827:0x60158e5500c55c78!8m2!3d17.6895321!4d74.0010987!16s%2Fg%2F11gjtzv_zb?entry=ttu&g_ep=EgoyMDI2MTIxMy4wIKXMDSoASAFQAw%3D%3D',
  'https://www.google.com/maps?q=17.6895321,74.0010987&z=18&output=embed',
  NULL,
  NULL,
  NULL,
  NULL,
  NULL,
  NULL,
  '28 years of experience, devoted to your memories. Satara, Maharashtra, India.',
  'Mahesh Tone Photography | Wedding Photography & Videography in Satara',
  '28 years of experience capturing weddings, engagements, and joyful family occasions naturally in Satara, Maharashtra, India.'
WHERE NOT EXISTS (SELECT 1 FROM public.site_settings);

INSERT INTO public.website_content (
  section_key,
  title,
  subtitle,
  description,
  button_text,
  button_link,
  is_published
)
VALUES
  (
    'home',
    'Mahesh Tone Photography',
    '28 years of experience, devoted to your memories',
    NULL,
    'View Our Work',
    '#our-work',
    TRUE
  ),
  (
    'about',
    'Hello, I am Mahesh Tone.',
    'About Us',
    E'I have been working in photography and videography for the past 28 years. Along the way, I have had the opportunity to witness many families'' happiest moments, and I am grateful to them.\n\nCameras and technology have changed over time, but my aim remains the same: to preserve your memories with care and honesty.',
    NULL,
    NULL,
    TRUE
  ),
  (
    'services',
    'Our Services',
    '28 Years of Photography & Videography Experience',
    'Thoughtful photography and film services crafted for weddings, engagements, and family occasions.',
    NULL,
    NULL,
    TRUE
  ),
  (
    'gallery',
    'Our Work',
    'Selected Moments',
    'Happy moments from some of our families, shared with their permission.',
    NULL,
    NULL,
    TRUE
  ),
  (
    'contact',
    'Contact',
    'Let''s Talk About Your Celebration',
    'Tell us the date and venue of your event, and let''s have a relaxed conversation.',
    'Send Inquiry',
    '#contact',
    TRUE
  )
ON CONFLICT (section_key) DO NOTHING;

INSERT INTO public.services (title, description, display_order, is_published)
SELECT title, description, display_order, is_published
FROM (
  VALUES
    ('Wedding Photography', 'rituals, relatives and joyful moments.', 1, TRUE),
    ('Cinematic Wedding Video', 'the story of your wedding, beautifully told.', 2, TRUE),
    ('Engagement and Other Ceremonies', 'every special family occasion.', 3, TRUE),
    ('Video Editing', 'highlight reels and full-length videos.', 4, TRUE)
) AS seed_services(title, description, display_order, is_published)
WHERE NOT EXISTS (SELECT 1 FROM public.services);

-- 012_update_contact_details.sql
-- Populate confirmed studio contact details, address, email, and Google Maps links

UPDATE public.site_settings
SET
  mobile_number = COALESCE(mobile_number, '8975222100'),
  whatsapp_number = COALESCE(whatsapp_number, '8975222100'),
  email = COALESCE(email, 'tonedigitals.mahesh@gmail.com'),
  address = COALESCE(
    address,
    '19/2A, Pantacha got, Karanje Turf Satara, Satara, Maharashtra 415001'
  ),
  google_maps_url = COALESCE(
    google_maps_url,
    'https://www.google.com/maps/place/Mahesh+Tone+Photography/@17.6895878,74.0009704,21z/data=!4m6!3m5!1s0x3bc2397ecf6f5827:0x60158e5500c55c78!8m2!3d17.6895321!4d74.0010987!16s%2Fg%2F11gjtzv_zb?entry=ttu&g_ep=EgoyMDI2MTIxMy4wIKXMDSoASAFQAw%3D%3D'
  ),
  google_maps_embed_url = COALESCE(
    google_maps_embed_url,
    'https://www.google.com/maps?q=17.6895321,74.0010987&z=18&output=embed'
  );

-- 013_create_analytics.sql
-- Privacy-conscious real website visit tracking and live visitor analytics

CREATE TABLE IF NOT EXISTS public.site_visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_session_id TEXT NOT NULL CHECK (char_length(trim(visitor_session_id)) >= 8),
  page_path TEXT NOT NULL DEFAULT '/',
  referrer TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_site_visits_created_at
  ON public.site_visits (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_site_visits_session
  ON public.site_visits (visitor_session_id, created_at DESC);

ALTER TABLE public.site_visits ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON public.site_visits TO anon, authenticated;
GRANT SELECT ON public.site_visits TO authenticated;

DROP POLICY IF EXISTS "Public can record site visits" ON public.site_visits;
CREATE POLICY "Public can record site visits"
  ON public.site_visits
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(trim(visitor_session_id)) >= 8
    AND char_length(trim(page_path)) >= 1
  );

DROP POLICY IF EXISTS "Active admins can read site visits" ON public.site_visits;
CREATE POLICY "Active admins can read site visits"
  ON public.site_visits
  FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime'
  ) AND NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'site_visits'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.site_visits;
  END IF;
END $$;

-- 014_create_seo_and_blog.sql
-- Dedicated SEO metadata table, site_settings SEO extensions, and optional admin-approved blog posts

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS business_description TEXT,
  ADD COLUMN IF NOT EXISTS default_og_image_url TEXT,
  ADD COLUMN IF NOT EXISTS google_rating NUMERIC(2,1) DEFAULT 5.0,
  ADD COLUMN IF NOT EXISTS google_reviews_count INTEGER DEFAULT 54;

UPDATE public.site_settings
SET
  address = COALESCE(
    NULLIF(address, ''),
    '19/2A, Pantacha got, Karanje Turf Satara, Satara, Maharashtra 415001'
  ),
  seo_title = COALESCE(
    NULLIF(seo_title, ''),
    'Wedding Photographer in Satara | Mahesh Tone Photography'
  ),
  seo_description = COALESCE(
    NULLIF(seo_description, ''),
    'Looking for a wedding or pre-wedding photographer in Satara? Mahesh Tone Photography brings 28 years of experience in wedding photography, cinematic wedding videos, and couple photoshoots.'
  ),
  business_description = COALESCE(
    business_description,
    'Mahesh Tone Photography is a Satara-based photography and videography studio with 28 years of experience capturing weddings, cinematic pre-wedding photography, engagements, and celebrations.'
  ),
  google_rating = COALESCE(google_rating, 5.0),
  google_reviews_count = COALESCE(google_reviews_count, 54);

CREATE TABLE IF NOT EXISTS public.seo_metadata (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_key TEXT NOT NULL UNIQUE CHECK (
    page_key IN ('home', 'about', 'services', 'gallery', 'contact', 'blog')
  ),
  seo_title TEXT NOT NULL,
  meta_description TEXT NOT NULL,
  canonical_url TEXT,
  og_title TEXT,
  og_description TEXT,
  og_image_url TEXT,
  keywords TEXT,
  robots_index BOOLEAN NOT NULL DEFAULT TRUE,
  robots_follow BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_seo_metadata_updated_at ON public.seo_metadata;
CREATE TRIGGER trg_seo_metadata_updated_at
  BEFORE UPDATE ON public.seo_metadata
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE IF NOT EXISTS public.blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  cover_image_url TEXT,
  cover_image_alt TEXT,
  category TEXT DEFAULT 'Wedding Planning',
  seo_title TEXT,
  seo_description TEXT,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_blog_posts_updated_at ON public.blog_posts;
CREATE TRIGGER trg_blog_posts_updated_at
  BEFORE UPDATE ON public.blog_posts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_blog_posts_published
  ON public.blog_posts (is_published, published_at DESC);

ALTER TABLE public.seo_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.seo_metadata TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.seo_metadata TO authenticated;
GRANT SELECT ON public.blog_posts TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.blog_posts TO authenticated;

DROP POLICY IF EXISTS "Public can read seo metadata" ON public.seo_metadata;
CREATE POLICY "Public can read seo metadata"
  ON public.seo_metadata
  FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Active admins can manage seo metadata" ON public.seo_metadata;
CREATE POLICY "Active admins can manage seo metadata"
  ON public.seo_metadata
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Public can read published blog posts" ON public.blog_posts;
CREATE POLICY "Public can read published blog posts"
  ON public.blog_posts
  FOR SELECT
  TO anon, authenticated
  USING (is_published = TRUE);

DROP POLICY IF EXISTS "Active admins can manage blog posts" ON public.blog_posts;
CREATE POLICY "Active admins can manage blog posts"
  ON public.blog_posts
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

INSERT INTO public.seo_metadata (
  page_key,
  seo_title,
  meta_description,
  canonical_url,
  og_title,
  og_description,
  keywords,
  robots_index,
  robots_follow
)
VALUES
  (
    'home',
    'Wedding Photographer in Satara | Mahesh Tone Photography',
    'Looking for a wedding or pre-wedding photographer in Satara? Mahesh Tone Photography brings 28 years of experience in wedding photography, cinematic wedding videos, and couple photoshoots.',
    NULL,
    'Wedding Photographer in Satara | Mahesh Tone Photography',
    '28 years of experience in wedding photography, pre-wedding photoshoots, cinematic wedding videos, and joyful celebrations in Satara, Maharashtra.',
    'Wedding Photographer in Satara, Pre Wedding Photography, Pre Wedding Photoshoot, Couple Photography, Pre Wedding Photographer, Cinematic Pre Wedding Photography, Best Photographer in Satara, Mahesh Tone Photography',
    TRUE,
    TRUE
  ),
  (
    'about',
    'About Mahesh Tone | 28 Years Photography Experience in Satara',
    'Meet Mahesh Tone, wedding and family photographer in Satara with 28 years of honest, natural photography and videography experience.',
    NULL,
    'About Mahesh Tone Photography | Satara',
    '28 years of preserving family weddings and milestone memories with care and honesty in Satara.',
    'Photographer in Satara, Professional Photographer in Satara, Mahesh Tone',
    TRUE,
    TRUE
  ),
  (
    'services',
    'Wedding Photography & Video Services in Satara | Mahesh Tone Photography',
    'Wedding photography, cinematic wedding videos, engagement ceremonies, and video editing in Satara, Maharashtra.',
    NULL,
    'Wedding Photography Services in Satara | Mahesh Tone Photography',
    'Wedding photography, cinematic wedding films, engagement coverage, and highlight video editing in Satara.',
    'Wedding Photography and Videography Satara, Cinematic Wedding Video Satara, Engagement Photographer Satara, Wedding Video Editing Satara',
    TRUE,
    TRUE
  ),
  (
    'gallery',
    'Wedding & Pre-Wedding Photography Portfolio | Mahesh Tone Photography Satara',
    'Explore real weddings, pre-wedding photoshoots, engagements, and ceremony photographs and films captured across Satara, Wai, Karad, and nearby regions.',
    NULL,
    'Our Work | Mahesh Tone Photography Portfolio',
    'Selected wedding, pre-wedding, and engagement photographs and films captured across Satara.',
    'Pre Wedding Photography, Pre Wedding Photoshoot, Couple Photography, Pre Wedding Photographer, Cinematic Pre Wedding Photography, Candid Wedding Photographer Satara, Traditional Wedding Photography Satara',
    TRUE,
    TRUE
  ),
  (
    'contact',
    'Contact Mahesh Tone Photography | Studio in Satara, Maharashtra',
    'Visit Mahesh Tone Photography at 19/2 A, Prassana Plaza, Pantacha Got, Satara or call +91 89752 22100 to discuss your wedding date and venue.',
    NULL,
    'Contact Mahesh Tone Photography | Satara',
    'Share your wedding date and venue for photography and cinematic videography in Satara.',
    'Photography Studio in Satara, Marriage Photographer Satara, Event Photography Satara',
    TRUE,
    TRUE
  ),
  (
    'blog',
    'Wedding Photography Tips & Guides | Mahesh Tone Photography Satara',
    'Helpful wedding planning and photography guides from Mahesh Tone Photography in Satara, Maharashtra.',
    NULL,
    'Wedding Photography Guides | Mahesh Tone Photography',
    'Practical tips for couples planning weddings and engagement shoots in Satara and Maharashtra.',
    'Wedding Photography Tips, Maharashtrian Wedding Photography, Wedding Photographer in Satara',
    TRUE,
    TRUE
  )
ON CONFLICT (page_key) DO NOTHING;

-- 015_add_watermark_settings.sql
-- Add configurable gallery watermark settings to site_settings

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS watermark_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS watermark_text TEXT DEFAULT 'Mahesh Tone Photography';

UPDATE public.site_settings
SET
  watermark_enabled = FALSE,
  watermark_text = COALESCE(watermark_text, 'Mahesh Tone Photography');

-- 016_replace_family_occasions_with_pre_wedding.sql
DO $$
DECLARE
  constraint_name TEXT;
BEGIN
  FOR constraint_name IN
    SELECT con.conname
    FROM pg_constraint con
    JOIN pg_class rel ON rel.oid = con.conrelid
    JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
    WHERE nsp.nspname = 'public'
      AND rel.relname = 'gallery_images'
      AND con.contype = 'c'
      AND pg_get_constraintdef(con.oid) ILIKE '%category%'
  LOOP
    EXECUTE format('ALTER TABLE public.gallery_images DROP CONSTRAINT IF EXISTS %I', constraint_name);
  END LOOP;
END $$;

UPDATE public.gallery_images
SET category = 'Other Ceremonies'
WHERE category = 'Family Occasions';

ALTER TABLE public.gallery_images
  ADD CONSTRAINT gallery_images_category_check
  CHECK (category IN ('Weddings', 'Engagements', 'Pre-Wedding', 'Other Ceremonies'));

UPDATE public.website_content
SET description = 'Thoughtful photography and film services crafted for weddings, pre-wedding shoots, engagements, and celebrations.'
WHERE section_key = 'services'
  AND description = 'Thoughtful photography and film services crafted for weddings, engagements, and family occasions.';

DO $$
BEGIN
  IF to_regclass('public.seo_metadata') IS NOT NULL THEN
    UPDATE public.seo_metadata
    SET
      seo_title = 'Wedding & Pre-Wedding Photography Portfolio | Mahesh Tone Photography Satara',
      meta_description = 'Explore real weddings, pre-wedding photoshoots, engagements, and ceremony photographs and films captured across Satara, Wai, Karad, and nearby regions.',
      og_description = 'Selected wedding, pre-wedding, and engagement photographs and films captured across Satara.',
      keywords = 'Pre Wedding Photography, Pre Wedding Photoshoot, Couple Photography, Pre Wedding Photographer, Cinematic Pre Wedding Photography, Candid Wedding Photographer Satara, Traditional Wedding Photography Satara',
      updated_at = NOW()
    WHERE page_key = 'gallery';
  END IF;
END $$;


-- Link existing Supabase Auth user(s) as super_admin
INSERT INTO public.admin_users (id, full_name, email, role, is_active)
SELECT id, 'Mahesh Tone', email, 'super_admin', TRUE
FROM auth.users
WHERE id = 'bf40adad-e0e1-4d21-b14d-bfaad9b28e07'
   OR email IN ('maheshtone14@gmail.com', 'tonedigitalsmahesh@gmail.com', 'tonedigitals.mahesh@gmail.com')
ON CONFLICT (id) DO UPDATE SET is_active = TRUE, role = 'super_admin';

-- Confirm created admin row
SELECT id, email, role, is_active FROM public.admin_users;
