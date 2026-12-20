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
  '28 years of experience capturing weddings, pre-wedding photoshoots, and joyful celebrations naturally in Satara, Maharashtra, India.'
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
    'Thoughtful photography and film services crafted for weddings, pre-wedding shoots, engagements, and celebrations.',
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
