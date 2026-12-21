"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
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
          aria-label={`${settings.business_name} — Home`}
          className="flex h-16 shrink-0 items-center overflow-hidden focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <Image
            src="/images/mahesh-tone-logo.png"
            alt="Mahesh Tone Photography Official Logo"
            width={1024}
            height={768}
            priority
            className={cn(
              "h-24 w-auto object-contain transition-[filter] duration-300 sm:h-28 lg:h-32",
              scrolled || mobileOpen ? "brightness-0" : "brightness-100"
            )}
          />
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
            {NAV_ITEMS.map((item, idx) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "text-base font-medium text-[#262626] transition-colors hover:text-[#A58B70]",
                  idx < NAV_ITEMS.length - 1
                    ? "border-b border-[#E8E2DA]/70 pb-3"
                    : "pb-1"
                )}
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
