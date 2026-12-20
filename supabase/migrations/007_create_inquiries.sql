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
