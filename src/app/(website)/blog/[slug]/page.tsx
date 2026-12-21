import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar } from "lucide-react";
import { ProtectedImage } from "@/components/shared/protected-image";
import { SiteFooter } from "@/components/website/site-footer";
import { getSiteBaseUrl } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import { getPublishedBlogPostBySlug } from "@/services/blog.service";
import { getPublicSiteSettings } from "@/services/settings.service";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [settings, post] = await Promise.all([
    getPublicSiteSettings(),
    getPublishedBlogPostBySlug(slug),
  ]);

  if (!post) {
    return {
      title: `Article Not Found | ${settings.business_name}`,
      robots: { index: false, follow: false },
    };
  }

  const baseUrl = getSiteBaseUrl();
  const title = post.seo_title || `${post.title} | ${settings.business_name}`;
  const description =
    post.seo_description ||
    post.excerpt ||
    `${post.title} — ${settings.business_name}, ${settings.location}`;
  const canonical = `${baseUrl}/blog/${post.slug}`;
  const image =
    post.cover_image_url ||
    settings.default_og_image_url ||
    settings.hero_image_url ||
    undefined;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "article",
      publishedTime: post.published_at || post.created_at,
      images: image
        ? [{ url: image, alt: post.cover_image_alt || post.title }]
        : undefined,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, post] = await Promise.all([
    getPublicSiteSettings(),
    getPublishedBlogPostBySlug(slug),
  ]);

  if (!post) {
    notFound();
  }

  const baseUrl = getSiteBaseUrl();
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.seo_description || post.excerpt || undefined,
    image: post.cover_image_url || undefined,
    datePublished: post.published_at || post.created_at,
    dateModified: post.updated_at,
    author: {
      "@type": "Person",
      name: settings.owner_name,
    },
    publisher: {
      "@type": "Organization",
      name: settings.business_name,
      url: baseUrl,
    },
    mainEntityOfPage: `${baseUrl}/blog/${post.slug}`,
  };

  const paragraphs = post.content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#262626]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <header className="border-b border-[#E8E2DA] bg-[#FAF9F6]">
        <div className="mx-auto flex h-20 max-w-4xl items-center justify-between px-6">
          <Link
            href="/"
            aria-label={`${settings.business_name} — Home`}
            className="flex h-16 shrink-0 items-center overflow-hidden"
          >
            <Image
              src="/images/mahesh-tone-logo.png"
              alt="Mahesh Tone Photography Official Logo"
              width={1024}
              height={768}
              priority
              className="h-24 w-auto object-contain brightness-0 sm:h-28"
            />
          </Link>
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-xs tracking-[0.16em] text-[#77716A] uppercase hover:text-[#262626]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Articles
          </Link>
        </div>
      </header>

      <article className="mx-auto max-w-4xl px-6 py-16 sm:py-24">
        <p className="font-accent text-base tracking-[0.2em] text-[#A58B70] uppercase">
          {post.category || "Wedding Guide"}
        </p>
        <h1 className="font-heading mt-3 text-3xl font-normal leading-tight text-[#262626] sm:text-5xl">
          {post.title}
        </h1>
        {post.published_at ? (
          <p className="mt-4 inline-flex items-center gap-2 text-xs text-[#77716A]">
            <Calendar className="h-3.5 w-3.5" />
            Published {formatDate(post.published_at)} · By {settings.owner_name}
          </p>
        ) : null}

        {post.cover_image_url ? (
          <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden border border-[#E8E2DA] bg-[#F1ECE5]">
            <ProtectedImage
              src={post.cover_image_url}
              alt={post.cover_image_alt || post.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-cover"
            />
          </div>
        ) : null}

        <div className="mt-10 space-y-6 text-base leading-relaxed text-[#262626]/90 sm:text-lg">
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        <div className="mt-14 border-t border-[#E8E2DA] pt-8">
          <p className="font-heading text-2xl text-[#262626]">
            Planning an upcoming wedding or family ceremony in Satara?
          </p>
          <p className="mt-2 text-sm text-[#77716A]">
            Tell us the date and venue of your event, and let&apos;s have a
            relaxed conversation.
          </p>
          <Link
            href="/#our-work"
            className="mt-5 inline-flex items-center justify-center bg-[#262626] px-7 py-3 text-xs font-medium tracking-[0.18em] text-white uppercase transition-colors hover:bg-[#A58B70]"
          >
            Explore Our Work
          </Link>
        </div>
      </article>

      <SiteFooter settings={settings} />
    </div>
  );
}
