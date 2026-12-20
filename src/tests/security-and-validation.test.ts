import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import {
  checkRateLimit,
  hasRecentInquiry,
  isDuplicateInquiry,
  recordRecentInquiry,
} from "@/lib/rate-limit";
import { detectImageTypeFromBytes } from "@/lib/upload-validation";
import { formatPhoneForTel, formatPhoneForWhatsApp } from "@/lib/utils";
import {
  extractYouTubeVideoId,
  getYouTubeThumbnailUrl,
} from "@/lib/youtube";
import { DEFAULT_SITE_SETTINGS } from "@/lib/defaults";
import {
  buildPageMetadata,
  buildStudioJsonLd,
  DEFAULT_SEO_METADATA,
} from "@/lib/seo";
import { updateAdminProfileSchema } from "@/validations/auth.schema";
import { GALLERY_CATEGORIES } from "@/types/database";
import { galleryImageCreateSchema, videoSchema } from "@/validations/gallery.schema";
import { inquirySchema } from "@/validations/inquiry.schema";
import { blogPostSchema, seoMetadataSchema } from "@/validations/seo.schema";
import {
  siteSettingsSchema,
  watermarkSettingsSchema,
} from "@/validations/settings.schema";

describe("YouTube URL extraction and validation", () => {
  it("extracts video IDs from watch, short, embed, and shorts URLs", () => {
    expect(
      extractYouTubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")
    ).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeVideoId("https://youtu.be/dQw4w9WgXcQ")).toBe(
      "dQw4w9WgXcQ"
    );
    expect(
      extractYouTubeVideoId("https://www.youtube.com/shorts/dQw4w9WgXcQ")
    ).toBe("dQw4w9WgXcQ");
    expect(
      extractYouTubeVideoId("https://www.youtube.com/embed/dQw4w9WgXcQ")
    ).toBe("dQw4w9WgXcQ");
  });

  it("rejects non-YouTube URLs in videoSchema", () => {
    const parsed = videoSchema.safeParse({
      title: "Wedding Highlight",
      youtube_url: "https://vimeo.com/123456789",
    });
    expect(parsed.success).toBe(false);
  });

  it("builds standard YouTube thumbnail URL", () => {
    expect(getYouTubeThumbnailUrl("dQw4w9WgXcQ")).toBe(
      "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg"
    );
  });
});

describe("Inquiry validation and anti-spam", () => {
  it("accepts valid customer inquiry", () => {
    const res = inquirySchema.safeParse({
      full_name: "Aarav Deshmukh",
      mobile_number: "+91 98220 12345",
      email: "aarav@example.com",
      event_type: "Wedding",
      event_date: "2026-12-20",
      event_venue: "Satara",
      message: "Looking for wedding photography and film.",
      website: "",
    });
    expect(res.success).toBe(true);
  });

  it("flags non-empty honeypot field", () => {
    const res = inquirySchema.safeParse({
      full_name: "Spam Bot",
      mobile_number: "9822012345",
      website: "https://spam.example",
    });
    expect(res.success).toBe(false);
  });

  it("enforces rate limits and records duplicate cooldown only on success", () => {
    const key = `test-ip-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(false);

    const uniqueMobile = `99${Date.now().toString().slice(-8)}`;
    expect(hasRecentInquiry(uniqueMobile, "2026-12-25", 60_000)).toBe(false);
    recordRecentInquiry(uniqueMobile, "2026-12-25");
    expect(hasRecentInquiry(uniqueMobile, "2026-12-25", 60_000)).toBe(true);

    const secondMobile = `98${Date.now().toString().slice(-8)}`;
    expect(isDuplicateInquiry(secondMobile, "2026-12-26", 60_000)).toBe(false);
    expect(isDuplicateInquiry(secondMobile, "2026-12-26", 60_000)).toBe(true);
  });
});

describe("Settings & Admin Profile validation", () => {
  it("allows valid https Google Maps embed URL and rejects arbitrary iframe hosts", () => {
    const valid = siteSettingsSchema.safeParse({
      business_name: "Mahesh Tone Photography",
      owner_name: "Mahesh Tone",
      tagline: "28 years of experience, devoted to your memories",
      experience_years: 28,
      location: "Satara, Maharashtra, India",
      google_maps_embed_url:
        "https://www.google.com/maps?q=17.6895321,74.0010987&z=18&output=embed",
    });
    expect(valid.success).toBe(true);

    const invalidHost = siteSettingsSchema.safeParse({
      business_name: "Mahesh Tone Photography",
      owner_name: "Mahesh Tone",
      tagline: "28 years of experience, devoted to your memories",
      experience_years: 28,
      location: "Satara, Maharashtra, India",
      google_maps_embed_url: "https://evil.example/embed",
    });
    expect(invalidHost.success).toBe(false);
  });

  it("validates admin profile full name updates", () => {
    expect(
      updateAdminProfileSchema.safeParse({ full_name: "Mahesh Tone" }).success
    ).toBe(true);
    expect(
      updateAdminProfileSchema.safeParse({ full_name: "A" }).success
    ).toBe(false);
  });
});

describe("File signature magic-byte validation", () => {
  it("recognizes valid JPEG and PNG headers", () => {
    const jpeg = new Uint8Array([
      0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0,
    ]);
    expect(detectImageTypeFromBytes(jpeg)).toEqual({
      mime: "image/jpeg",
      extension: "jpg",
    });

    const png = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0,
    ]);
    expect(detectImageTypeFromBytes(png)).toEqual({
      mime: "image/png",
      extension: "png",
    });
  });

  it("rejects disguised text or executable bytes", () => {
    const fake = new TextEncoder().encode("not really an image file");
    expect(detectImageTypeFromBytes(fake)).toBeNull();
  });

  it("rejects SVG containing script tags", () => {
    const xssSvg = new TextEncoder().encode(
      '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'
    );
    expect(detectImageTypeFromBytes(xssSvg, true)).toBeNull();
  });
});

describe("Phone formatting helpers", () => {
  it("normalizes 10-digit Indian mobile numbers for WhatsApp", () => {
    expect(formatPhoneForWhatsApp("98220 12345")).toBe("919822012345");
    expect(formatPhoneForTel("+91 98220-12345")).toBe("+919822012345");
  });
});

describe("Supabase SQL migrations & RLS policies", () => {
  const migrationsDir = path.resolve(process.cwd(), "supabase/migrations");

  it("contains all 14 sequential SQL migration files", () => {
    const expected = [
      "001_create_admin_users.sql",
      "002_create_site_settings.sql",
      "003_create_website_content.sql",
      "004_create_services.sql",
      "005_create_gallery_images.sql",
      "006_create_gallery_videos.sql",
      "007_create_inquiries.sql",
      "008_enable_rls_policies.sql",
      "009_storage_policies.sql",
      "010_create_indexes.sql",
      "011_seed_initial_data.sql",
      "012_update_contact_details.sql",
      "013_create_analytics.sql",
      "014_create_seo_and_blog.sql",
      "015_add_watermark_settings.sql",
      "016_replace_family_occasions_with_pre_wedding.sql",
    ];

    for (const file of expected) {
      expect(fs.existsSync(path.join(migrationsDir, file))).toBe(true);
    }
  });

  it("enables RLS and grants least-privilege access on all tables including analytics", () => {
    const rlsSql = fs.readFileSync(
      path.join(migrationsDir, "008_enable_rls_policies.sql"),
      "utf8"
    );

    const tables = [
      "admin_users",
      "site_settings",
      "website_content",
      "services",
      "gallery_images",
      "gallery_videos",
      "inquiries",
    ];

    for (const table of tables) {
      expect(rlsSql).toContain(
        `ALTER TABLE public.${table} ENABLE ROW LEVEL SECURITY;`
      );
    }

    expect(rlsSql).toContain("SECURITY DEFINER");
    expect(rlsSql).toContain("SET search_path = public, auth");
    expect(rlsSql).toContain("GRANT USAGE ON SCHEMA public TO anon, authenticated;");
    expect(rlsSql).toContain("GRANT INSERT ON public.inquiries TO anon, authenticated;");

    const inquiriesSection = rlsSql.split("-- 7. inquiries")[1] ?? "";
    expect(inquiriesSection).toContain("FOR INSERT");
    expect(inquiriesSection).not.toMatch(
      /ON public\.inquiries[\s\S]*FOR SELECT[\s\S]*TO anon/
    );
    expect(inquiriesSection).toMatch(
      /CREATE POLICY "Active admins can read inquiries"\s+ON public\.inquiries\s+FOR SELECT\s+TO authenticated\s+USING \(public\.is_active_admin\(\)\);/
    );

    const analyticsSql = fs.readFileSync(
      path.join(migrationsDir, "013_create_analytics.sql"),
      "utf8"
    );
    expect(analyticsSql).toContain(
      "ALTER TABLE public.site_visits ENABLE ROW LEVEL SECURITY;"
    );
    expect(analyticsSql).toContain(
      "GRANT INSERT ON public.site_visits TO anon, authenticated;"
    );
    expect(analyticsSql).toContain(
      "GRANT SELECT ON public.site_visits TO authenticated;"
    );
  });
});

describe("Technical SEO metadata, JSON-LD, and blog validation", () => {
  it("builds homepage metadata with canonical, OG, Twitter, and robots", () => {
    const meta = buildPageMetadata({
      settings: DEFAULT_SITE_SETTINGS,
      seo: DEFAULT_SEO_METADATA.home,
      path: "/",
    });
    expect(meta.title).toBe(
      "Wedding Photographer in Satara | Mahesh Tone Photography"
    );
    expect(meta.alternates?.canonical).toBeTruthy();
    expect(meta.openGraph?.title).toBe(
      "Wedding Photographer in Satara | Mahesh Tone Photography"
    );
    expect(meta.twitter).toBeTruthy();
  });

  it("builds LocalBusiness JSON-LD with verified address and Satara areaServed", () => {
    const ld = buildStudioJsonLd(DEFAULT_SITE_SETTINGS);
    expect(ld["@type"]).toContain("LocalBusiness");
    expect(ld.address.postalCode).toBe("415001");
    expect(ld.address.streetAddress).toContain("Prassana Plaza");
    expect(ld.areaServed.some((c) => c.name === "Satara")).toBe(true);
    expect(ld.aggregateRating?.ratingValue).toBe(5);
    expect(ld.aggregateRating?.ratingCount).toBe(54);
  });

  it("validates SEO metadata and blog post slug rules", () => {
    expect(
      seoMetadataSchema.safeParse({
        page_key: "home",
        seo_title: "Wedding Photographer in Satara | Mahesh Tone Photography",
        meta_description:
          "Looking for a wedding photographer in Satara? 28 years of experience.",
        robots_index: true,
        robots_follow: true,
      }).success
    ).toBe(true);

    expect(
      blogPostSchema.safeParse({
        title: "How to Choose a Wedding Photographer in Satara",
        slug: "Invalid Slug With Spaces",
        content:
          "A helpful article about wedding photography in Satara with practical guidance for families.",
        is_published: false,
      }).success
    ).toBe(false);
  });

  it("validates watermark settings toggle and text", () => {
    expect(
      watermarkSettingsSchema.safeParse({
        watermark_enabled: true,
        watermark_text: "Mahesh Tone Photography",
      }).success
    ).toBe(true);

    expect(
      watermarkSettingsSchema.safeParse({
        watermark_enabled: false,
        watermark_text: "",
      }).success
    ).toBe(true);
  });

  it("replaces Family Occasions with Pre-Wedding across gallery categories, validation, and SEO", () => {
    expect(GALLERY_CATEGORIES).toEqual([
      "Weddings",
      "Engagements",
      "Pre-Wedding",
      "Other Ceremonies",
    ]);
    expect(GALLERY_CATEGORIES).not.toContain("Family Occasions");

    expect(
      galleryImageCreateSchema.safeParse({
        title: "Couple Sunset Portrait",
        category: "Pre-Wedding",
        alt_text: "Pre wedding photoshoot in Satara by Mahesh Tone Photography",
        display_order: 1,
        is_featured: true,
        is_published: true,
      }).success
    ).toBe(true);

    expect(
      galleryImageCreateSchema.safeParse({
        title: "Legacy Entry",
        category: "Family Occasions",
        alt_text: "Legacy alt text",
        display_order: 1,
        is_featured: false,
        is_published: true,
      }).success
    ).toBe(false);

    expect(DEFAULT_SEO_METADATA.gallery.keywords).toContain(
      "Pre Wedding Photography"
    );
    expect(DEFAULT_SEO_METADATA.gallery.meta_description).not.toContain(
      "Family Occasions"
    );
  });
});
