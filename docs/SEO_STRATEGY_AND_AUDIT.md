# Mahesh Tone Photography — Technical & Local SEO Documentation

## 1. SEO Audit Summary (Implemented)

| Area | Before | Implemented Solution |
| :--- | :--- | :--- |
| **Homepage Metadata** | Generic title & minimal Open Graph | Exact SEO title, meta description, canonical URL, Open Graph, Twitter cards, robots directives, and Google Search Console verification tag via [src/lib/seo.ts](file:///e:/Clients/Mahesh%20Tone%20Photography/src/lib/seo.ts) |
| **Heading Hierarchy** | H1 brand name only; generic section H2s | Single `<h1>` (`Mahesh Tone Photography – Wedding Photographer in Satara`) + descriptive `<h2>` headings while preserving approved client copy |
| **Structured Data** | Basic `ProfessionalService` JSON-LD | Full `LocalBusiness` + `ProfessionalService` (`additionalType: Photographer`) JSON-LD with verified NAP, geo coordinates, Satara-region `areaServed`, and visible-matched `AggregateRating` (`5.0` / `54` reviews) |
| **Admin Indexing Protection** | Relied only on `robots.txt` | Added `robots: { index: false, follow: false }` in [src/app/admin/layout.tsx](file:///e:/Clients/Mahesh%20Tone%20Photography/src/app/admin/layout.tsx) AND `X-Robots-Tag: noindex, nofollow` in [next.config.ts](file:///e:/Clients/Mahesh%20Tone%20Photography/next.config.ts) |
| **Admin SEO Management** | Basic SEO inputs in Settings | Dedicated `/admin/seo` SEO Manager backed by `public.seo_metadata` + `public.blog_posts`, live Google/Social previews, character counters, missing-metadata warnings, and image alt-text audit |
| **GA4 Event Tracking** | None | Optional `NEXT_PUBLIC_GA_MEASUREMENT_ID` integration in [src/components/shared/google-analytics.tsx](file:///e:/Clients/Mahesh%20Tone%20Photography/src/components/shared/google-analytics.tsx) tracking `phone_click`, `whatsapp_click`, `inquiry_submit`, `gallery_image_view`, `video_play` |

---

## 2. Keyword Mapping Document

| Keyword Group | Target Terms | Mapped Placement |
| :--- | :--- | :--- |
| **Primary** | Wedding Photographer in Satara, Best Photographer in Satara, Wedding Photography in Satara, Photographer in Satara, Photography Studio in Satara, Professional Photographer in Satara, Wedding Photography and Videography Satara, Mahesh Tone Photography | Homepage `<title>`, meta description, `<h1>`, JSON-LD `name`/`description`, `seo_metadata` (`home`), Footer NAP |
| **Secondary** | Candid Wedding Photographer Satara, Traditional Wedding Photography Satara, Wedding Videographer Satara, Cinematic Wedding Video Satara, Engagement Photographer Satara, Family Photography Satara, Event Photography Satara, Wedding Video Editing Satara, Marriage Photographer Satara | Services section (`services`), Portfolio category filters & gallery image `alt_text`, Video titles/descriptions, `seo_metadata` (`services`, `gallery`) |
| **Local Service Area** | Karad, Wai, Koregaon Satara, Phaltan, Mahabaleshwar, Panchgani, Patan Satara | `areaServed` in JSON-LD (`City` entities), natural regional service note under Services, and optional admin-approved local guides in `/blog` (no doorway pages) |

---

## 3. Metadata Matrix

| Route | Indexable | Title | Canonical |
| :--- | :--- | :--- | :--- |
| `/` | Yes (`index, follow`) | `Wedding Photographer in Satara \| Mahesh Tone Photography` | `${NEXT_PUBLIC_SITE_URL}` |
| `/blog` | Yes (when articles exist) | `Wedding Photography Tips & Guides \| Mahesh Tone Photography Satara` | `${NEXT_PUBLIC_SITE_URL}/blog` |
| `/blog/[slug]` | Yes (published only) | Dynamic `{post.seo_title \|\| post.title} \| Mahesh Tone Photography` | `${NEXT_PUBLIC_SITE_URL}/blog/{slug}` |
| `/admin/*`, `/api/*` | **No** (`noindex, nofollow`) | `Studio Admin \| Mahesh Tone Photography` | Excluded from `sitemap.xml` and `robots.txt` |

---

## 4. Image SEO Guidelines

1. **Filenames**: Upload with descriptive kebab-case filenames (e.g., `wedding-photography-satara.webp`, `candid-wedding-photography-satara.webp`, `engagement-photography-satara.webp`).
2. **Unique Alt Text**: Use **Admin → SEO Manager → Image Alt Text** to write unique, accurate descriptions for each image instead of repeating identical text.
3. **Optimization**: Images are served via `next/image` with automatic AVIF/WebP negotiation, responsive `sizes` attributes, prioritized hero loading (`priority`), and lazy loading for below-the-fold portfolio items.

---

## 5. Google Business Profile Optimization Checklist

- [ ] Verify exact **NAP** consistency across Google Business Profile and the website:
  - **Name**: `Mahesh Tone Photography`
  - **Address**: `19/2 A, Prassana Plaza, Pantacha Got, Satara, Maharashtra 415001`
  - **Phone**: `+91 89752 22100`
- [ ] Set primary category to **Wedding Photographer** and secondary categories to **Photographer**, **Video Production Service**, **Photography Studio**.
- [ ] Add your production website URL (`https://your-domain.com`) to the Google Business Profile Website field.
- [ ] Add service areas genuinely served: Satara, Wai, Karad, Koregaon, Phaltan, Mahabaleshwar, Panchgani, Patan.
- [ ] Upload high-resolution real wedding, engagement, and studio photographs regularly and reply thoughtfully to client reviews.

*(Note: Website SEO supports technical crawlability and local clarity, while Google Maps rankings depend on profile verification, proximity, prominence, and genuine customer reviews.)*

---

## 6. Google Search Console & GA4 Setup Guide

### Google Search Console
1. Sign in to [Google Search Console](https://search.google.com/search-console) and add your production domain property.
2. Choose **HTML tag** verification, copy the `content` verification token, and set it in `.env.local` / Vercel Environment Variables:
   ```env
   NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=your-verification-token
   ```
3. Deploy/restart the site and click **Verify** in Search Console.
4. Submit your sitemap URL: `https://your-domain.com/sitemap.xml`.
5. Use **URL Inspection** on your homepage `/` to request indexing, then monitor **Indexing → Pages** and **Performance** weekly.

### Optional Google Analytics 4
1. Create a GA4 Web Stream and copy your `G-XXXXXXXXXX` Measurement ID.
2. Set `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX` in your environment variables.
3. Tracked studio events: `phone_click`, `whatsapp_click`, `inquiry_submit`, `gallery_image_view`, and `video_play`.
