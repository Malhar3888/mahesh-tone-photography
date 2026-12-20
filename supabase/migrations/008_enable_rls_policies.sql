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
