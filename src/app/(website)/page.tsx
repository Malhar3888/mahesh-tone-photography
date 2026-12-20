import type { Metadata } from "next";
import { PortfolioSection } from "@/components/gallery/portfolio-section";
import { AboutSection } from "@/components/website/about-section";
import { ContactSection } from "@/components/website/contact-section";
import { HeroSection } from "@/components/website/hero-section";
import { MobileStickyActions } from "@/components/website/mobile-sticky-actions";
import { ServicesSection } from "@/components/website/services-section";
import { SiteFooter } from "@/components/website/site-footer";
import { SiteHeader } from "@/components/website/site-header";
import { VisitTracker } from "@/components/website/visit-tracker";
import { buildPageMetadata, buildStudioJsonLd } from "@/lib/seo";
import { getPublishedWebsiteContent } from "@/services/content.service";
import { getPublishedGalleryImages } from "@/services/gallery.service";
import { getPublicSeoMetadata } from "@/services/seo.service";
import { getPublishedServices } from "@/services/services.service";
import { getPublicSiteSettings } from "@/services/settings.service";
import { getPublishedVideos } from "@/services/video.service";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, homeSeo] = await Promise.all([
    getPublicSiteSettings(),
    getPublicSeoMetadata("home"),
  ]);

  return buildPageMetadata({
    settings,
    seo: homeSeo,
    path: "/",
  });
}

export default async function HomePage() {
  const [settings, content, services, galleryImages, galleryVideos] =
    await Promise.all([
      getPublicSiteSettings(),
      getPublishedWebsiteContent(),
      getPublishedServices(),
      getPublishedGalleryImages(),
      getPublishedVideos(),
    ]);

  const jsonLd = buildStudioJsonLd(settings);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader settings={settings} />
      <main>
        <HeroSection settings={settings} content={content.home} />
        <AboutSection settings={settings} content={content.about} />
        <ServicesSection content={content.services} services={services} />
        <PortfolioSection
          content={content.gallery}
          images={galleryImages}
          videos={galleryVideos}
        />
        <ContactSection settings={settings} content={content.contact} />
      </main>
      <SiteFooter settings={settings} />
      <MobileStickyActions settings={settings} />
      <VisitTracker />
    </>
  );
}
