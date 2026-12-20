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
-- Replace the 'Family Occasions' gallery category with 'Pre-Wedding' safely without deleting photos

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

-- Reassign any legacy 'Family Occasions' records instead of deleting photos
UPDATE public.gallery_images
SET category = 'Other Ceremonies'
WHERE category = 'Family Occasions';

ALTER TABLE public.gallery_images
  ADD CONSTRAINT gallery_images_category_check
  CHECK (category IN ('Weddings', 'Engagements', 'Pre-Wedding', 'Other Ceremonies'));

-- Update default services section subtitle/description if unchanged
UPDATE public.website_content
SET description = 'Thoughtful photography and film services crafted for weddings, pre-wedding shoots, engagements, and celebrations.'
WHERE section_key = 'services'
  AND description = 'Thoughtful photography and film services crafted for weddings, engagements, and family occasions.';

-- Update SEO metadata for gallery with Pre-Wedding Photography keywords when seo_metadata table exists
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

