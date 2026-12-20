# Database Schema — Mahesh Tone Photography

All tables reside in the `public` schema with Row Level Security (RLS) enabled on every table.

---

## Tables Overview

### 1. `admin_users`
Stores authorized studio administrators linked 1:1 with `auth.users(id)`.

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE` | Supabase Auth user ID |
| `full_name` | `TEXT` | | Administrator display name |
| `email` | `TEXT` | `NOT NULL UNIQUE` | Login email |
| `role` | `TEXT` | `NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin'))` | Role |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Account status |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Trigger-maintained |

### 2. `site_settings`
Global studio configuration, contact details, media URLs, social links, and SEO settings. Missing contact fields remain `NULL` until entered by the admin.

| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `UUID` | Primary key |
| `business_name` | `TEXT` | Default `'Mahesh Tone Photography'` |
| `owner_name` | `TEXT` | Default `'Mahesh Tone'` |
| `tagline` | `TEXT` | Default `'28 years of experience, devoted to your memories'` |
| `experience_years` | `INTEGER` | Default `28` |
| `location` | `TEXT` | Default `'Satara, Maharashtra, India'` |
| `mobile_number` | `TEXT` | Nullable until provided |
| `whatsapp_number` | `TEXT` | Nullable until provided |
| `email` | `TEXT` | Nullable until provided |
| `address` | `TEXT` | Nullable until provided |
| `google_maps_url` | `TEXT` | Direct Maps link |
| `google_maps_embed_url` | `TEXT` | Embed iframe URL |
| `logo_url` | `TEXT` | Uploaded to `branding` bucket |
| `hero_image_url` | `TEXT` | Uploaded to `website-media` bucket |
| `about_image_url` | `TEXT` | Uploaded to `website-media` bucket |
| `instagram_url` | `TEXT` | Optional social URL |
| `facebook_url` | `TEXT` | Optional social URL |
| `youtube_url` | `TEXT` | Optional social URL |
| `footer_text` | `TEXT` | Footer summary copy |
| `seo_title` | `TEXT` | Dynamic metadata title |
| `seo_description` | `TEXT` | Dynamic metadata description |
| `seo_keywords` | `TEXT` | Meta keywords |
| `created_at`, `updated_at` | `TIMESTAMPTZ` | Auto-managed |

### 3. `website_content`
Copy and settings for the 5 public website sections (`home`, `about`, `services`, `gallery`, `contact`).

| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `UUID` | Primary key |
| `section_key` | `TEXT UNIQUE` | `'home' | 'about' | 'services' | 'gallery' | 'contact'` |
| `title` | `TEXT` | Section heading |
| `subtitle` | `TEXT` | Eyebrow / tagline |
| `description` | `TEXT` | Body copy |
| `image_url` | `TEXT` | Optional section image |
| `button_text` | `TEXT` | CTA label |
| `button_link` | `TEXT` | CTA anchor/URL |
| `is_published` | `BOOLEAN` | Default `TRUE` |
| `updated_at` | `TIMESTAMPTZ` | Auto-managed |

### 4. `services`
Studio services (seeded with the 4 approved services).

| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `UUID` | Primary key |
| `title` | `TEXT NOT NULL` | Service name |
| `description` | `TEXT NOT NULL` | Service description |
| `image_url` | `TEXT` | Uploaded to `services` bucket |
| `storage_path` | `TEXT` | Storage object path for cleanup |
| `display_order` | `INTEGER` | Sort position |
| `is_published` | `BOOLEAN` | Visibility flag |
| `created_at`, `updated_at` | `TIMESTAMPTZ` | Auto-managed |

### 5. `gallery_images`
Portfolio photographs stored in the `gallery` bucket.

| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `UUID` | Primary key |
| `title` | `TEXT NOT NULL` | Photo title |
| `description` | `TEXT` | Optional caption |
| `image_url` | `TEXT NOT NULL` | Public storage URL |
| `storage_path` | `TEXT NOT NULL` | Storage object path for deletion |
| `category` | `TEXT NOT NULL` | `'Weddings' | 'Engagements' | 'Family Occasions' | 'Other Ceremonies'` |
| `alt_text` | `TEXT NOT NULL` | Accessible/SEO alt attribute |
| `display_order` | `INTEGER` | Sort order |
| `is_featured` | `BOOLEAN` | Highlight flag |
| `is_published` | `BOOLEAN` | Visibility flag |
| `created_at`, `updated_at` | `TIMESTAMPTZ` | Auto-managed |

### 6. `gallery_videos`
YouTube showcase videos.

| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `UUID` | Primary key |
| `title` | `TEXT NOT NULL` | Video title |
| `description` | `TEXT` | Optional description |
| `youtube_url` | `TEXT NOT NULL` | Canonical YouTube watch URL |
| `youtube_video_id` | `TEXT NOT NULL` | Validated 11-char YouTube ID |
| `thumbnail_url` | `TEXT` | Custom or automatic `i.ytimg.com` thumbnail |
| `display_order` | `INTEGER` | Sort order |
| `is_published` | `BOOLEAN` | Visibility flag |
| `created_at`, `updated_at` | `TIMESTAMPTZ` | Auto-managed |

### 7. `inquiries`
Customer contact form submissions.

| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `UUID` | Primary key |
| `full_name` | `TEXT NOT NULL` | Min 2 trimmed chars |
| `mobile_number` | `TEXT NOT NULL` | Min 8 trimmed chars |
| `email` | `TEXT` | Optional email |
| `event_type` | `TEXT` | Wedding, Engagement, etc. |
| `event_date` | `DATE` | Optional event date |
| `event_venue` | `TEXT` | Optional venue |
| `message` | `TEXT` | Customer notes |
| `status` | `TEXT NOT NULL` | `'new' | 'read' | 'contacted' | 'completed' | 'archived'` |
| `is_read` | `BOOLEAN NOT NULL` | Default `FALSE` |
| `created_at` | `TIMESTAMPTZ` | Indexed DESC |

---

## Row Level Security Summary

Authorization is enforced by `public.is_active_admin()` (`SECURITY DEFINER`, `SET search_path = public, auth`), which checks `public.admin_users` for `auth.uid()` with `is_active = TRUE` without causing recursive RLS checks.

- **Anonymous & Public Users**:
  - `SELECT` on `site_settings`, published `website_content`, published `services`, published `gallery_images`, and published `gallery_videos`.
  - `INSERT` on `inquiries` (only with `status = 'new'` and `is_read = FALSE`).
  - Zero access to `SELECT`, `UPDATE`, or `DELETE` `inquiries`, `admin_users`, or unpublished records.
- **Active Administrators**:
  - Full `SELECT`, `INSERT`, `UPDATE`, `DELETE` across studio tables and storage buckets.
