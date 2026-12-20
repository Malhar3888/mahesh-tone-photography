"use client";

import { motion } from "framer-motion";
import { Camera } from "lucide-react";
import { ProtectedImage } from "@/components/shared/protected-image";
import type { SiteSettings, WebsiteContent } from "@/types/database";

interface AboutSectionProps {
  settings: SiteSettings;
  content: WebsiteContent;
}

export function AboutSection({ settings, content }: AboutSectionProps) {
  const portraitUrl = settings.about_image_url || content.image_url;
  const headingLabel = content.subtitle || "About Us";
  const title = content.title || `Hello, I am ${settings.owner_name}.`;
  const paragraphs = (content.description || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section
      id="about"
      className="border-b border-[#E8E2DA] bg-[#FAF9F6] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Portrait Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md">
              {/* Subtle editorial offset frame */}
              <div
                aria-hidden="true"
                className="absolute -bottom-4 -right-4 top-4 left-4 border border-[#A58B70]/50"
              />
              <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#E8E2DA] bg-[#F1ECE5]">
                {portraitUrl ? (
                  <ProtectedImage
                    src={portraitUrl}
                    alt={`${settings.owner_name} — ${settings.business_name}`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center px-8 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#A58B70]/40 bg-[#FAF9F6] text-[#A58B70]">
                      <Camera className="h-7 w-7 stroke-[1.5]" />
                    </div>
                    <p className="font-heading mt-5 text-xl text-[#262626]">
                      {settings.owner_name}
                    </p>
                    <p className="mt-1 text-xs tracking-[0.18em] text-[#77716A] uppercase">
                      {settings.location}
                    </p>
                  </div>
                )}
              </div>

              {/* 28 Years Experience highlight */}
              <div className="relative mt-6 inline-flex items-baseline gap-3 border-l-2 border-[#A58B70] bg-[#FAF9F6] py-1 pl-4">
                <span className="font-heading text-3xl text-[#262626]">
                  {settings.experience_years}
                </span>
                <span className="text-xs tracking-[0.16em] text-[#77716A] uppercase">
                  Years of Experience
                </span>
              </div>
            </div>
          </motion.div>

          {/* Editorial Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <p className="font-accent text-base tracking-[0.22em] text-[#A58B70] uppercase">
              {headingLabel}
            </p>
            <h2 className="font-heading mt-3 text-3xl font-normal leading-tight text-[#262626] sm:text-5xl">
              {title}
            </h2>
            <p className="mt-2 text-xs font-medium tracking-[0.18em] text-[#A58B70] uppercase">
              {settings.experience_years} Years of Photography &amp; Videography Experience
            </p>

            <div className="mt-8 space-y-5 text-base leading-relaxed text-[#77716A] sm:text-lg">
              {paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-10 border-t border-[#E8E2DA] pt-6">
              <p className="font-accent text-xl italic text-[#262626]">
                &ldquo;{settings.tagline}&rdquo;
              </p>
              <p className="mt-1 text-xs tracking-[0.16em] text-[#77716A] uppercase">
                {settings.business_name} · {settings.location}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
