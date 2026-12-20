"use client";

import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { ProtectedImage } from "@/components/shared/protected-image";
import type { SiteSettings, WebsiteContent } from "@/types/database";

interface HeroSectionProps {
  settings: SiteSettings;
  content: WebsiteContent;
}

export function HeroSection({ settings, content }: HeroSectionProps) {
  const heroImage = settings.hero_image_url || content.image_url;
  const businessName = content.title || settings.business_name;
  const tagline = content.subtitle || settings.tagline;
  const intro = content.description?.trim() || null;
  const primaryButtonText = content.button_text || "View Our Work";
  const primaryButtonLink = content.button_link || "#our-work";

  return (
    <section
      id="home"
      className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-[#231F1B] text-white"
    >
      {/* Full-width cinematic background video with optional hero image fallback/poster */}
      {heroImage ? (
        <ProtectedImage
          src={heroImage}
          alt={`${businessName} — Wedding Photography & Videography`}
          fill
          priority
          sizes="100vw"
          wrapperClassName="absolute inset-0"
          className="object-cover object-center"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_top,#3C342D_0%,#221E1A_55%,#171411_100%)]"
        />
      )}

      <video
        aria-hidden="true"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        controlsList="nodownload nofullscreen noremoteplayback"
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
        poster={heroImage || undefined}
        className="protected-media pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-center"
      >
        <source src="/videos/open.mp4" type="video/mp4" />
      </video>

      {/* Subtle atmospheric overlay for editorial readability */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black/65"
      />

      {/* Architectural hairline frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 bottom-4 top-20 border border-white/15 sm:inset-x-8 sm:bottom-8 sm:top-22"
      />

      <div className="relative z-10 mx-auto max-w-4xl px-6 pt-32 pb-16 text-center sm:pt-36 sm:pb-20 lg:pt-40">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <p className="mb-6 inline-block border border-white/30 bg-black/25 px-4 py-1.5 text-xs tracking-[0.22em] text-[#E8DFD3] uppercase backdrop-blur-xs">
            {settings.experience_years} Years of Photography &amp; Videography Experience
          </p>

          <h1 className="font-heading text-4xl font-normal tracking-tight text-white sm:text-6xl lg:text-7xl">
            {businessName}
            <span className="font-accent mt-2 block text-xl font-normal tracking-wide text-[#E8DFD3] sm:text-2xl">
              &ndash; Wedding Photographer in Satara
            </span>
          </h1>

          <p className="font-accent mt-5 text-2xl italic tracking-wide text-[#EFE6DA] sm:text-3xl">
            {tagline}
          </p>

          {intro ? (
            <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
              {intro}
            </p>
          ) : null}

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a
              href={primaryButtonLink}
              className="inline-flex min-w-[190px] items-center justify-center bg-[#FAF9F6] px-8 py-3.5 text-xs font-medium tracking-[0.18em] text-[#262626] uppercase transition-colors hover:bg-[#A58B70] hover:text-white"
            >
              {primaryButtonText}
            </a>
            <a
              href="#contact"
              className="inline-flex min-w-[190px] items-center justify-center border border-white/75 bg-transparent px-8 py-3.5 text-xs font-medium tracking-[0.18em] text-white uppercase transition-colors hover:bg-white hover:text-[#262626]"
            >
              Contact Us
            </a>
          </div>
        </motion.div>
      </div>

      <a
        href="#about"
        aria-label="Scroll to About Us section"
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-white/70 transition-colors hover:text-white"
      >
        <ArrowDown className="h-5 w-5" />
      </a>
    </section>
  );
}
