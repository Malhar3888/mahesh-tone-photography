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
