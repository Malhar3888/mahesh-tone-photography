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
