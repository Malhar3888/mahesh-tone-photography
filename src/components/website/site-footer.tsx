import Link from "next/link";
import { formatPhoneForTel, formatPhoneForWhatsApp } from "@/lib/utils";
import type { SiteSettings } from "@/types/database";

interface SiteFooterProps {
  settings: SiteSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const year = new Date().getFullYear();
  const telHref = formatPhoneForTel(settings.mobile_number);
  const whatsappDigits = formatPhoneForWhatsApp(settings.whatsapp_number);

  return (
    <footer className="border-t border-[#E8E2DA] bg-[#FAF9F6] pb-14 pt-16 text-[#262626] md:pb-12">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 border-b border-[#E8E2DA] pb-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <h3 className="font-heading text-2xl">{settings.business_name}</h3>
            <p className="font-accent mt-2 text-lg italic text-[#77716A]">
              {settings.tagline}
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#77716A]">
              {settings.footer_text ||
                `${settings.experience_years} years of experience, devoted to your memories. ${settings.location}.`}
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs tracking-[0.18em] text-[#A58B70] uppercase">
              Navigation
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#77716A]">
              <li>
                <a href="#home" className="hover:text-[#262626]">
                  Home
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-[#262626]">
                  About Us
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#262626]">
                  Services
                </a>
              </li>
              <li>
                <a href="#our-work" className="hover:text-[#262626]">
                  Our Work
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-[#262626]">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs tracking-[0.18em] text-[#A58B70] uppercase">
              Studio
            </p>
            <div className="mt-4 space-y-2 text-sm text-[#77716A]">
              <p>{settings.owner_name}</p>
              <p>{settings.address || settings.location}</p>
              {telHref && settings.mobile_number ? (
                <p>
                  <a
                    href={`tel:${telHref}`}
                    className="transition-colors hover:text-[#262626]"
                  >
                    Mobile: {settings.mobile_number}
                  </a>
                </p>
              ) : null}
              {whatsappDigits && settings.whatsapp_number ? (
                <p>
                  <a
                    href={`https://wa.me/${whatsappDigits}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[#262626]"
                  >
                    WhatsApp: {settings.whatsapp_number}
                  </a>
                </p>
              ) : null}
              {settings.email ? (
                <p>
                  <a
                    href={`mailto:${settings.email}`}
                    className="break-all transition-colors hover:text-[#262626]"
                  >
                    {settings.email}
                  </a>
                </p>
              ) : null}
              {settings.google_maps_url ? (
                <p>
                  <a
                    href={settings.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs uppercase tracking-wider text-[#A58B70] underline underline-offset-4 hover:text-[#262626]"
                  >
                    View Location on Google Maps
                  </a>
                </p>
              ) : null}
              {settings.instagram_url ||
              settings.facebook_url ||
              settings.youtube_url ? (
                <div className="flex flex-wrap gap-4 pt-2">
                  {settings.instagram_url && (
                    <a
                      href={settings.instagram_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs uppercase tracking-wider text-[#262626] underline underline-offset-4 hover:text-[#A58B70]"
                    >
                      Instagram
                    </a>
                  )}
                  {settings.facebook_url && (
                    <a
                      href={settings.facebook_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs uppercase tracking-wider text-[#262626] underline underline-offset-4 hover:text-[#A58B70]"
                    >
                      Facebook
                    </a>
                  )}
                  {settings.youtube_url && (
                    <a
                      href={settings.youtube_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs uppercase tracking-wider text-[#262626] underline underline-offset-4 hover:text-[#A58B70]"
                    >
                      YouTube
                    </a>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 text-xs text-[#77716A] sm:flex-row">
          <p>
            &copy; {year} {settings.business_name}. All rights reserved.
          </p>
          <Link
            href="/admin/login"
            className="transition-colors hover:text-[#262626]"
          >
            Studio Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
