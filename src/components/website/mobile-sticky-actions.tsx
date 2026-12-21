"use client";

import { MessageSquare } from "lucide-react";
import type { SiteSettings } from "@/types/database";

interface MobileStickyActionsProps {
  settings: SiteSettings;
}

export function MobileStickyActions({ settings }: MobileStickyActionsProps) {
  return (
    <a
      href="#contact"
      aria-label={`Contact ${settings.business_name}`}
      title="Contact Us"
      className="fixed bottom-5 right-[18px] z-30 inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#E8E2DA]/80 bg-[#262626] text-white shadow-sm transition-colors hover:border-[#A58B70] hover:bg-[#A58B70] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A58B70] md:bottom-[94px] md:right-[29px]"
    >
      <MessageSquare className="h-5 w-5 stroke-[1.75]" />
    </a>
  );
}
