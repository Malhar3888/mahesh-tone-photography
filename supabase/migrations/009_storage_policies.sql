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
