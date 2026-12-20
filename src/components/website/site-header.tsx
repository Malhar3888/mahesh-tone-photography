"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { ProtectedImage } from "@/components/shared/protected-image";
import { cn } from "@/lib/utils";
import type { SiteSettings } from "@/types/database";

const NAV_ITEMS = [
  { label: "Home", href: "#home" },
  { label: "About Us", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Our Work", href: "#our-work" },
  { label: "Contact", href: "#contact" },
] as const;

interface SiteHeaderProps {
  settings: SiteSettings;
}

export function SiteHeader({ settings }: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-300",
        scrolled || mobileOpen
          ? "border-b border-[#E8E2DA] bg-[#FAF9F6]/95 backdrop-blur-md text-[#262626]"
          : "border-b border-transparent bg-transparent text-white"
      )}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">
        <Link
          href="#home"
          className="flex items-center gap-3 focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          {settings.logo_url ? (
            <div className="relative h-10 w-10 overflow-hidden rounded-full border border-[#E8E2DA]/60">
              <ProtectedImage
                src={settings.logo_url}
                alt={settings.business_name}
                fill
                sizes="40px"
                className="object-cover"
              />
            </div>
          ) : null}
          <div className="flex flex-col">
            <span className="font-heading text-lg tracking-wide sm:text-xl">
              {settings.business_name}
            </span>
            <span
              className={cn(
                "font-accent text-xs tracking-[0.18em] uppercase",
                scrolled || mobileOpen ? "text-[#77716A]" : "text-white/80"
              )}
            >
              Satara · Est. {new Date().getFullYear() - settings.experience_years}
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={cn(
                "text-sm tracking-wide transition-colors",
                scrolled
                  ? "text-[#262626] hover:text-[#A58B70]"
                  : "text-white/90 hover:text-white"
              )}
            >
              {item.label}
            </a>
          ))}
          <a
            href="#contact"
            className={cn(
              "px-5 py-2.5 text-xs font-medium tracking-[0.16em] uppercase transition-colors",
              scrolled
                ? "border border-[#262626] bg-[#262626] text-white hover:bg-[#A58B70] hover:border-[#A58B70]"
                : "border border-white/70 bg-white/10 text-white hover:bg-white hover:text-[#262626]"
            )}
          >
            Contact
          </a>
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#E8E2DA] bg-[#FAF9F6] px-6 py-6 md:hidden"
        >
          <div className="flex flex-col space-y-4">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="border-b border-[#E8E2DA]/70 pb-3 text-base font-medium text-[#262626] transition-colors hover:text-[#A58B70]"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex w-full items-center justify-center bg-[#262626] px-5 py-3 text-xs font-medium tracking-[0.16em] text-white uppercase transition-colors hover:bg-[#A58B70]"
            >
              Contact Us
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
