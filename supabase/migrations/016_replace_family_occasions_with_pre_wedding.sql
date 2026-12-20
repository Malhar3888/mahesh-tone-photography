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
