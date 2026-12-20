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
