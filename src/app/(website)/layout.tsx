import type { ReactNode } from "react";
import { PublicMediaGuard } from "@/components/shared/public-media-guard";

export default function WebsiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#262626]">
      <PublicMediaGuard />
      {children}
    </div>
  );
}
