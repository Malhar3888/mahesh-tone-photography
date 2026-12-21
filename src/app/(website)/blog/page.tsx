import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Calendar } from "lucide-react";
import { ProtectedImage } from "@/components/shared/protected-image";
import { SiteFooter } from "@/components/website/site-footer";
import { buildPageMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import { getPublishedBlogPosts } from "@/services/blog.service";
import { getPublicSeoMetadata } from "@/services/seo.service";
import { getPublicSiteSettings } from "@/services/settings.service";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, blogSeo] = await Promise.all([
    getPublicSiteSettings(),
    getPublicSeoMetadata("blog"),
  ]);
  return buildPageMetadata({
    settings,
    seo: blogSeo,
    path: "/blog",
  });
}

export default async function BlogIndexPage() {
  const [settings, posts] = await Promise.all([
    getPublicSiteSettings(),
    getPublishedBlogPosts(),
  ]);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#262626]">
      <header className="border-b border-[#E8E2DA] bg-[#FAF9F6]">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-6">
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
            href="/"
            className="inline-flex items-center gap-2 text-xs tracking-[0.16em] text-[#77716A] uppercase hover:text-[#262626]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Studio
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
        <div className="max-w-2xl">
          <p className="font-accent text-base tracking-[0.22em] text-[#A58B70] uppercase">
            Wedding Planning &amp; Photography Notes
          </p>
          <h1 className="font-heading mt-3 text-4xl font-normal text-[#262626] sm:text-5xl">
            Journal &amp; Guides
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#77716A] sm:text-base">
            Thoughtful wedding photography guides and local ceremony planning
            tips from {settings.business_name} in Satara.
          </p>
        </div>

        {posts.length > 0 ? (
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <article
                key={post.id}
                className="flex flex-col overflow-hidden border border-[#E8E2DA] bg-white transition-colors hover:border-[#A58B70]"
              >
                {post.cover_image_url ? (
                  <div className="relative aspect-[16/10] w-full bg-[#F1ECE5]">
                    <ProtectedImage
                      src={post.cover_image_url}
                      alt={post.cover_image_alt || post.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                ) : null}
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between text-[11px] tracking-[0.15em] text-[#A58B70] uppercase">
                    <span>{post.category || "Wedding Guide"}</span>
                    {post.published_at ? (
                      <span className="inline-flex items-center gap-1 text-[#77716A]">
                        <Calendar className="h-3 w-3" />
                        {formatDate(post.published_at)}
                      </span>
                    ) : null}
                  </div>
                  <h2 className="font-heading mt-3 text-2xl text-[#262626]">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="hover:text-[#A58B70]"
                    >
                      {post.title}
                    </Link>
                  </h2>
                  {post.excerpt ? (
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#77716A]">
                      {post.excerpt}
                    </p>
                  ) : null}
                  <div className="mt-auto pt-5">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="text-xs font-medium tracking-[0.16em] text-[#262626] uppercase underline underline-offset-4 hover:text-[#A58B70]"
                    >
                      Read Article
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-12 border border-[#E8E2DA] bg-[#F1ECE5]/50 px-6 py-16 text-center">
            <h2 className="font-heading text-2xl text-[#262626]">
              Guides Coming Soon
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#77716A]">
              Articles approved and published in the Studio Admin SEO Manager
              will appear here.
            </p>
          </div>
        )}
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
