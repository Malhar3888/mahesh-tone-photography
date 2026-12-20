import type { Metadata } from "next";
import type {
  SeoMetadataRecord,
  SeoPageKey,
  SiteSettings,
} from "@/types/database";

export function getSiteBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }

  const vercelProdUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProdUrl) {
    return `https://${vercelProdUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }

  return "http://localhost:3000";
}

export const DEFAULT_SEO_METADATA: Record<SeoPageKey, SeoMetadataRecord> = {
  home: {
    id: "default-seo-home",
    page_key: "home",
    seo_title: "Wedding Photographer in Satara | Mahesh Tone Photography",
    meta_description:
      "Looking for a wedding or pre-wedding photographer in Satara? Mahesh Tone Photography brings 28 years of experience in wedding photography, cinematic wedding videos, and couple photoshoots.",
    canonical_url: null,
    og_title: "Wedding Photographer in Satara | Mahesh Tone Photography",
    og_description:
      "28 years of experience in wedding photography, pre-wedding photoshoots, cinematic wedding videos, and joyful celebrations in Satara, Maharashtra.",
    og_image_url: null,
    keywords:
      "Wedding Photographer in Satara, Pre Wedding Photography, Pre Wedding Photoshoot, Couple Photography, Pre Wedding Photographer, Cinematic Pre Wedding Photography, Best Photographer in Satara, Photography Studio in Satara, Mahesh Tone Photography",
    robots_index: true,
    robots_follow: true,
    updated_at: new Date(0).toISOString(),
  },
  about: {
    id: "default-seo-about",
    page_key: "about",
    seo_title: "About Mahesh Tone | 28 Years Photography Experience in Satara",
    meta_description:
      "Meet Mahesh Tone, wedding and family photographer in Satara with 28 years of honest, natural photography and videography experience.",
    canonical_url: null,
    og_title: "About Mahesh Tone Photography | Satara",
    og_description:
      "28 years of preserving family weddings and milestone memories with care and honesty in Satara.",
    og_image_url: null,
    keywords:
      "Photographer in Satara, Professional Photographer in Satara, Mahesh Tone",
    robots_index: true,
    robots_follow: true,
    updated_at: new Date(0).toISOString(),
  },
  services: {
    id: "default-seo-services",
    page_key: "services",
    seo_title:
      "Wedding & Pre-Wedding Photography Services in Satara | Mahesh Tone Photography",
    meta_description:
      "Wedding photography, cinematic pre-wedding photography, engagement ceremonies, and video editing in Satara, Maharashtra.",
    canonical_url: null,
    og_title:
      "Wedding & Pre-Wedding Photography Services in Satara | Mahesh Tone Photography",
    og_description:
      "Wedding photography, pre-wedding photoshoots, cinematic wedding films, engagement coverage, and video editing in Satara.",
    og_image_url: null,
    keywords:
      "Wedding Photography and Videography Satara, Pre Wedding Photography, Pre Wedding Photoshoot, Cinematic Pre Wedding Photography, Engagement Photographer Satara, Wedding Video Editing Satara",
    robots_index: true,
    robots_follow: true,
    updated_at: new Date(0).toISOString(),
  },
  gallery: {
    id: "default-seo-gallery",
    page_key: "gallery",
    seo_title:
      "Wedding & Pre-Wedding Photography Portfolio | Mahesh Tone Photography Satara",
    meta_description:
      "Explore real weddings, pre-wedding photoshoots, engagements, and ceremony photographs and films captured across Satara, Wai, Karad, and nearby regions.",
    canonical_url: null,
    og_title: "Our Work | Mahesh Tone Photography Portfolio",
    og_description:
      "Selected wedding, pre-wedding, and engagement photographs and films captured across Satara.",
    og_image_url: null,
    keywords:
      "Pre Wedding Photography, Pre Wedding Photoshoot, Couple Photography, Pre Wedding Photographer, Cinematic Pre Wedding Photography, Candid Wedding Photographer Satara, Traditional Wedding Photography Satara",
    robots_index: true,
    robots_follow: true,
    updated_at: new Date(0).toISOString(),
  },
  contact: {
    id: "default-seo-contact",
    page_key: "contact",
    seo_title: "Contact Mahesh Tone Photography | Studio in Satara, Maharashtra",
    meta_description:
      "Visit Mahesh Tone Photography at 19/2 A, Prassana Plaza, Pantacha Got, Satara or call +91 89752 22100 to discuss your wedding date and venue.",
    canonical_url: null,
    og_title: "Contact Mahesh Tone Photography | Satara",
    og_description:
      "Share your wedding date and venue for photography and cinematic videography in Satara.",
    og_image_url: null,
    keywords:
      "Photography Studio in Satara, Marriage Photographer Satara, Event Photography Satara",
    robots_index: true,
    robots_follow: true,
    updated_at: new Date(0).toISOString(),
  },
  blog: {
    id: "default-seo-blog",
    page_key: "blog",
    seo_title: "Wedding Photography Tips & Guides | Mahesh Tone Photography Satara",
    meta_description:
      "Helpful wedding planning and photography guides from Mahesh Tone Photography in Satara, Maharashtra.",
    canonical_url: null,
    og_title: "Wedding Photography Guides | Mahesh Tone Photography",
    og_description:
      "Practical tips for couples planning weddings and engagement shoots in Satara and Maharashtra.",
    og_image_url: null,
    keywords:
      "Wedding Photography Tips, Maharashtrian Wedding Photography, Wedding Photographer in Satara",
    robots_index: true,
    robots_follow: true,
    updated_at: new Date(0).toISOString(),
  },
};

export function buildPageMetadata(options: {
  settings: SiteSettings;
  seo?: SeoMetadataRecord | null;
  path?: string;
}): Metadata {
  const { settings, seo, path = "/" } = options;
  const baseUrl = getSiteBaseUrl();
  const title =
    seo?.seo_title ||
    settings.seo_title ||
    DEFAULT_SEO_METADATA.home.seo_title;
  const description =
    seo?.meta_description ||
    settings.seo_description ||
    DEFAULT_SEO_METADATA.home.meta_description;
  const canonical = seo?.canonical_url || `${baseUrl}${path === "/" ? "" : path}`;
  const ogTitle = seo?.og_title || title;
  const ogDescription = seo?.og_description || description;
  const ogImage =
    seo?.og_image_url ||
    settings.default_og_image_url ||
    settings.hero_image_url ||
    undefined;
  const keywords =
    seo?.keywords || settings.seo_keywords || DEFAULT_SEO_METADATA.home.keywords;
  const googleVerification =
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined;

  return {
    title,
    description,
    keywords: keywords || undefined,
    metadataBase: new URL(baseUrl),
    alternates: {
      canonical,
    },
    robots: {
      index: seo ? seo.robots_index : true,
      follow: seo ? seo.robots_follow : true,
    },
    verification: googleVerification
      ? { google: googleVerification }
      : undefined,
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: canonical,
      type: "website",
      locale: "en_IN",
      siteName: settings.business_name,
      images: ogImage
        ? [{ url: ogImage, alt: settings.business_name }]
        : undefined,
    },
    twitter: {
      card: ogImage ? "summary_large_image" : "summary",
      title: ogTitle,
      description: ogDescription,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export function buildStudioJsonLd(settings: SiteSettings) {
  const baseUrl = getSiteBaseUrl();
  const phone = settings.mobile_number
    ? settings.mobile_number.startsWith("+")
      ? settings.mobile_number
      : `+91 ${settings.mobile_number}`
    : undefined;
  const image =
    settings.default_og_image_url || settings.hero_image_url || undefined;

  const rating = settings.google_rating ?? 5.0;
  const reviewCount = settings.google_reviews_count ?? 54;

  return {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "ProfessionalService"],
    additionalType: "https://schema.org/Photographer",
    name: settings.business_name,
    url: baseUrl,
    description:
      settings.business_description ||
      settings.seo_description ||
      settings.tagline,
    image,
    telephone: phone,
    email: settings.email || undefined,
    founder: {
      "@type": "Person",
      name: settings.owner_name,
    },
    address: {
      "@type": "PostalAddress",
      streetAddress:
        settings.address ||
        "19/2 A, Prassana Plaza, Pantacha Got",
      addressLocality: "Satara",
      addressRegion: "Maharashtra",
      postalCode: "415001",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 17.6895321,
      longitude: 74.0010987,
    },
    hasMap: settings.google_maps_url || undefined,
    areaServed: [
      "Satara",
      "Karad",
      "Wai",
      "Koregaon",
      "Phaltan",
      "Mahabaleshwar",
      "Panchgani",
      "Patan",
    ].map((place) => ({
      "@type": "City",
      name: place,
    })),
    aggregateRating:
      rating > 0 && reviewCount > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: rating,
            bestRating: 5,
            ratingCount: reviewCount,
          }
        : undefined,
    sameAs: [
      settings.instagram_url,
      settings.facebook_url,
      settings.youtube_url,
    ].filter(Boolean),
  };
}
