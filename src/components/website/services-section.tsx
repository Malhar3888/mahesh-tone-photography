"use client";

import { motion } from "framer-motion";
import { Camera, Film, HeartHandshake, Sparkles } from "lucide-react";
import { ProtectedImage } from "@/components/shared/protected-image";
import type { ServiceItem, WebsiteContent } from "@/types/database";

const SERVICE_ICONS = [Camera, Film, HeartHandshake, Sparkles] as const;

interface ServicesSectionProps {
  content: WebsiteContent;
  services: ServiceItem[];
}

export function ServicesSection({ content, services }: ServicesSectionProps) {
  return (
    <section
      id="services"
      className="border-b border-[#E8E2DA] bg-[#F1ECE5] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-accent text-base tracking-[0.22em] text-[#A58B70] uppercase">
            {content.subtitle || "28 Years of Photography & Videography Experience"}
          </p>
          <h2 className="font-heading mt-3 text-3xl font-normal text-[#262626] sm:text-5xl">
            {content.title || "Our Services"}
          </h2>
          <p className="mt-2 text-xs tracking-[0.18em] text-[#77716A] uppercase">
            Wedding Photography Services in Satara
          </p>
          {content.description ? (
            <p className="mt-4 text-sm leading-relaxed text-[#77716A] sm:text-base">
              {content.description}
            </p>
          ) : null}
          <p className="mt-2 text-xs text-[#77716A]">
            Serving families across Satara, Wai, Karad, Koregaon, Phaltan,
            Mahabaleshwar, Panchgani, and Patan.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2">
          {services.map((service, index) => {
            const Icon = SERVICE_ICONS[index % SERVICE_ICONS.length];
            const indexLabel = String(index + 1).padStart(2, "0");

            return (
              <motion.article
                key={service.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: index * 0.06 }}
                className="group overflow-hidden border border-[#E8E2DA] bg-[#FAF9F6] transition-colors duration-300 hover:border-[#A58B70]"
              >
                {service.image_url ? (
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#E8E2DA] bg-[#E8E2DA]/40">
                    <ProtectedImage
                      src={service.image_url}
                      alt={service.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                ) : null}

                <div className="p-8 sm:p-10">
                  <div className="flex items-center justify-between">
                    <span className="font-accent text-2xl text-[#A58B70]">
                      {indexLabel}
                    </span>
                    <Icon className="h-5 w-5 text-[#A58B70] stroke-[1.5]" />
                  </div>

                  <h3 className="font-heading mt-5 text-2xl font-normal text-[#262626]">
                    {service.title}
                  </h3>

                  <p className="mt-3 text-base leading-relaxed text-[#77716A]">
                    {service.description}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
