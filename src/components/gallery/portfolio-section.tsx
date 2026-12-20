"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Film,
  Image as ImageIcon,
  Play,
  X,
} from "lucide-react";
import { ProtectedImage } from "@/components/shared/protected-image";
import { trackEvent } from "@/lib/analytics";
import { getYouTubeEmbedUrl, getYouTubeThumbnailUrl } from "@/lib/youtube";
import { cn } from "@/lib/utils";
import {
  GALLERY_CATEGORIES,
  type GalleryCategory,
  type GalleryImage,
  type GalleryVideo,
  type WebsiteContent,
} from "@/types/database";

interface PortfolioSectionProps {
  content: WebsiteContent;
  images: GalleryImage[];
  videos: GalleryVideo[];
}

export function PortfolioSection({
  content,
  images,
  videos,
}: PortfolioSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | GalleryCategory
  >("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeVideo, setActiveVideo] = useState<GalleryVideo | null>(null);

  const filteredImages = useMemo(() => {
    if (selectedCategory === "All") return images;
    return images.filter((img) => img.category === selectedCategory);
  }, [images, selectedCategory]);

  const handleNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || filteredImages.length === 0) return null;
      return (prev + 1) % filteredImages.length;
    });
  }, [filteredImages.length]);

  const handlePrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || filteredImages.length === 0) return null;
      return (prev - 1 + filteredImages.length) % filteredImages.length;
    });
  }, [filteredImages.length]);

  useEffect(() => {
    if (lightboxIndex === null && !activeVideo) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
        setActiveVideo(null);
      } else if (lightboxIndex !== null && e.key === "ArrowRight") {
        handleNext();
      } else if (lightboxIndex !== null && e.key === "ArrowLeft") {
        handlePrev();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, activeVideo, handleNext, handlePrev]);

  const currentLightboxImage =
    lightboxIndex !== null ? filteredImages[lightboxIndex] ?? null : null;

  return (
    <section
      id="our-work"
      className="border-b border-[#E8E2DA] bg-[#FAF9F6] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-accent text-base tracking-[0.22em] text-[#A58B70] uppercase">
            {content.subtitle || "Selected Moments"}
          </p>
          <h2 className="font-heading mt-3 text-3xl font-normal text-[#262626] sm:text-5xl">
            {content.title || "Our Work"}
          </h2>
          <p className="mt-2 text-xs tracking-[0.18em] text-[#77716A] uppercase">
            Explore Our Wedding Photography Portfolio
          </p>
          <p className="mt-4 text-sm leading-relaxed text-[#77716A] sm:text-base">
            {content.description ||
              "Happy moments from some of our families, shared with their permission."}
          </p>
        </div>

        {/* Category filter tabs */}
        <div
          role="tablist"
          aria-label="Filter gallery by category"
          className="mt-12 flex flex-wrap items-center justify-center gap-2 sm:gap-3"
        >
          {(["All", ...GALLERY_CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedCategory(cat);
                  setLightboxIndex(null);
                }}
                className={cn(
                  "cursor-pointer border px-5 py-2 text-xs tracking-[0.16em] uppercase transition-colors",
                  active
                    ? "border-[#262626] bg-[#262626] text-white"
                    : "border-[#E8E2DA] bg-white text-[#77716A] hover:border-[#A58B70] hover:text-[#262626]"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Masonry / Editorial Photo Grid */}
        {filteredImages.length > 0 ? (
          <div className="mt-12 columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
            <AnimatePresence mode="popLayout">
              {filteredImages.map((image, idx) => (
                <motion.figure
                  key={image.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="group relative break-inside-avoid overflow-hidden border border-[#E8E2DA] bg-[#F1ECE5]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setLightboxIndex(idx);
                      trackEvent("gallery_image_view", {
                        title: image.title,
                        category: image.category,
                      });
                    }}
                    className="relative block w-full cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A58B70]"
                    aria-label={`View ${image.title} in full screen`}
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden sm:aspect-auto">
                      <ProtectedImage
                        src={image.image_url}
                        alt={image.alt_text || image.title}
                        width={900}
                        height={1100}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="h-auto w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="absolute inset-0 z-[3] flex flex-col justify-between bg-gradient-to-t from-black/70 via-transparent to-transparent p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      <div className="flex justify-end">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#262626]">
                          <Expand className="h-4 w-4" />
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] tracking-[0.18em] text-[#E8DFD3] uppercase">
                          {image.category}
                        </span>
                        <h3 className="font-heading mt-1 text-lg text-white">
                          {image.title}
                        </h3>
                      </div>
                    </div>
                  </button>
                </motion.figure>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="mt-12 border border-[#E8E2DA] bg-[#F1ECE5]/55 px-6 py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#E8E2DA] bg-white text-[#A58B70]">
              <ImageIcon className="h-5 w-5 stroke-[1.5]" />
            </div>
            <h3 className="font-heading mt-4 text-xl text-[#262626]">
              {images.length === 0
                ? "Portfolio Photographs Coming Soon"
                : selectedCategory === "Pre-Wedding"
                  ? "Pre-Wedding Portfolio Coming Soon"
                  : `No photographs in ${selectedCategory} yet`}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#77716A]">
              {images.length === 0
                ? "Published wedding, engagement, and pre-wedding photographs uploaded via the studio Admin Panel will appear here."
                : selectedCategory === "Pre-Wedding"
                  ? "Pre-Wedding couple photoshoot moments added via the studio Admin Panel will appear here soon."
                  : "Try selecting another category or view all published moments."}
            </p>
            {selectedCategory !== "All" && images.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All");
                  setLightboxIndex(null);
                }}
                className="mt-5 inline-flex cursor-pointer items-center justify-center border border-[#262626] bg-white px-5 py-2 text-xs tracking-[0.16em] text-[#262626] uppercase transition-colors hover:bg-[#262626] hover:text-white"
              >
                View All Categories
              </button>
            ) : null}
          </div>
        )}

        {/* Cinematic Films / YouTube Videos */}
        <div className="mt-20 border-t border-[#E8E2DA] pt-16">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-accent text-base tracking-[0.2em] text-[#A58B70] uppercase">
                Wedding &amp; Event Films
              </p>
              <h3 className="font-heading mt-2 text-2xl font-normal text-[#262626] sm:text-4xl">
                Selected Films
              </h3>
            </div>
            <p className="max-w-md text-sm text-[#77716A]">
              Highlight reels and full-story films crafted to let you relive
              your celebration.
            </p>
          </div>

          {videos.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {videos.map((video) => {
                const thumb =
                  video.thumbnail_url ||
                  getYouTubeThumbnailUrl(video.youtube_video_id);
                return (
                  <article
                    key={video.id}
                    className="group border border-[#E8E2DA] bg-white transition-colors hover:border-[#A58B70]"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveVideo(video);
                        trackEvent("video_play", { title: video.title });
                      }}
                      className="relative block aspect-video w-full cursor-pointer overflow-hidden bg-[#231F1B] focus:outline-none"
                      aria-label={`Play video: ${video.title}`}
                    >
                      <ProtectedImage
                        src={thumb}
                        alt={video.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 z-[3] flex items-center justify-center bg-black/30 transition-colors group-hover:bg-black/45">
                        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/80 bg-white/95 text-[#262626] transition-transform duration-300 group-hover:scale-105">
                          <Play className="ml-0.5 h-5 w-5 fill-current" />
                        </span>
                      </div>
                    </button>
                    <div className="p-6">
                      <h4 className="font-heading text-xl text-[#262626]">
                        {video.title}
                      </h4>
                      {video.description ? (
                        <p className="mt-2 line-clamp-2 text-sm text-[#77716A]">
                          {video.description}
                        </p>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-10 border border-[#E8E2DA] bg-[#F1ECE5]/40 px-6 py-12 text-center">
              <Film className="mx-auto h-6 w-6 text-[#A58B70] stroke-[1.5]" />
              <p className="mt-3 text-sm text-[#77716A]">
                Published YouTube wedding films added in the Admin Panel will be
                featured here.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Full-screen Image Lightbox */}
      {currentLightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={currentLightboxImage.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 sm:p-8"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close lightbox"
            className="absolute right-5 top-5 z-10 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/50 text-white transition-colors hover:bg-white hover:text-[#262626]"
          >
            <X className="h-5 w-5" />
          </button>

          {filteredImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous photograph"
                className="absolute left-4 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/50 text-white transition-colors hover:bg-white hover:text-[#262626]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next photograph"
                className="absolute right-4 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/50 text-white transition-colors hover:bg-white hover:text-[#262626]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div className="flex max-h-full w-full max-w-5xl flex-col items-center">
            <div className="relative h-[70vh] w-full sm:h-[78vh]">
              <ProtectedImage
                src={currentLightboxImage.image_url}
                alt={
                  currentLightboxImage.alt_text || currentLightboxImage.title
                }
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>
            <div className="mt-4 flex w-full flex-col items-center justify-between gap-2 text-center text-white sm:flex-row sm:text-left">
              <div>
                <p className="text-xs tracking-[0.18em] text-[#A58B70] uppercase">
                  {currentLightboxImage.category}
                </p>
                <h3 className="font-heading text-xl">
                  {currentLightboxImage.title}
                </h3>
                {currentLightboxImage.description ? (
                  <p className="mt-1 text-sm text-white/75">
                    {currentLightboxImage.description}
                  </p>
                ) : null}
              </div>
              <span className="text-xs tracking-widest text-white/60">
                {(lightboxIndex ?? 0) + 1} / {filteredImages.length}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Video Modal */}
      {activeVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-8"
        >
          <div className="relative w-full max-w-4xl border border-white/15 bg-[#171411] p-4 sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h3 className="font-heading text-xl text-white">
                  {activeVideo.title}
                </h3>
                {activeVideo.description ? (
                  <p className="mt-1 text-sm text-white/70">
                    {activeVideo.description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video player"
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white hover:bg-white hover:text-[#262626]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="relative aspect-video w-full overflow-hidden bg-black">
              <iframe
                src={getYouTubeEmbedUrl(activeVideo.youtube_video_id)}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
