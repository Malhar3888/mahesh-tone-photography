export type AdminRole = "admin" | "super_admin";

export type SectionKey = "home" | "about" | "services" | "gallery" | "contact";

export const GALLERY_CATEGORIES = [
  "Weddings",
  "Engagements",
  "Family Occasions",
  "Other Ceremonies",
] as const;

export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];

export const INQUIRY_STATUSES = [
  "new",
  "read",
  "contacted",
  "completed",
  "archived",
] as const;

export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export interface AdminUser {
  id: string;
  full_name: string | null;
  email: string;
  role: AdminRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SiteSettings {
  id: string;
  business_name: string;
  owner_name: string;
  tagline: string;
  experience_years: number;
  location: string;
  mobile_number: string | null;
  whatsapp_number: string | null;
  email: string | null;
  address: string | null;
  google_maps_url: string | null;
  google_maps_embed_url: string | null;
  logo_url: string | null;
  hero_image_url: string | null;
  about_image_url: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  youtube_url: string | null;
  footer_text: string | null;
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string | null;
  business_description?: string | null;
  default_og_image_url?: string | null;
  google_rating?: number | null;
  google_reviews_count?: number | null;
  watermark_enabled?: boolean | null;
  watermark_text?: string | null;
  created_at: string;
  updated_at: string;
}

export const SEO_PAGE_KEYS = [
  "home",
  "about",
  "services",
  "gallery",
  "contact",
  "blog",
] as const;

export type SeoPageKey = (typeof SEO_PAGE_KEYS)[number];

export interface SeoMetadataRecord {
  id: string;
  page_key: SeoPageKey;
  seo_title: string;
  meta_description: string;
  canonical_url: string | null;
  og_title: string | null;
  og_description: string | null;
  og_image_url: string | null;
  keywords: string | null;
  robots_index: boolean;
  robots_follow: boolean;
  updated_at: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  cover_image_url: string | null;
  cover_image_alt: string | null;
  category: string | null;
  seo_title: string | null;
  seo_description: string | null;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface WebsiteContent {
  id: string;
  section_key: SectionKey;
  title: string | null;
  subtitle: string | null;
  description: string | null;
  image_url: string | null;
  button_text: string | null;
  button_link: string | null;
  is_published: boolean;
  updated_at: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  storage_path: string | null;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface GalleryImage {
  id: string;
  title: string;
  description: string | null;
  image_url: string;
  storage_path: string;
  category: GalleryCategory;
  alt_text: string;
  display_order: number;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface GalleryVideo {
  id: string;
  title: string;
  description: string | null;
  youtube_url: string;
  youtube_video_id: string;
  thumbnail_url: string | null;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Inquiry {
  id: string;
  full_name: string;
  mobile_number: string;
  email: string | null;
  event_type: string | null;
  event_date: string | null;
  event_venue: string | null;
  message: string | null;
  status: InquiryStatus;
  is_read: boolean;
  created_at: string;
}

export interface DashboardMetrics {
  totalSiteViews: number;
  analyticsConfigured: boolean;
  totalGalleryImages: number;
  publishedGalleryImages: number;
  totalVideos: number;
  publishedVideos: number;
  totalInquiries: number;
  unreadInquiries: number;
  newInquiries: number;
  contactedInquiries: number;
  completedInquiries: number;
  inquiriesByStatus: Array<{ status: string; count: number }>;
}

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  fieldErrors?: Record<string, string[]>;
}
