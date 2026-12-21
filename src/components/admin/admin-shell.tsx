"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Camera,
  ExternalLink,
  FileEdit,
  Film,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { logoutAdminAction } from "@/actions/auth.actions";
import { useRealtimeInquiries } from "@/hooks/use-realtime-inquiries";
import { cn } from "@/lib/utils";
import type { AdminUser } from "@/types/database";

interface AdminShellProps {
  admin: AdminUser;
  initialUnreadCount: number;
  children: React.ReactNode;
}

const NAV_LINKS = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Gallery", href: "/admin/gallery", icon: ImageIcon },
  { label: "Videos", href: "/admin/videos", icon: Film },
  { label: "Content Editor", href: "/admin/content", icon: FileEdit },
  { label: "Services", href: "/admin/services", icon: Layers },
  { label: "Messages", href: "/admin/messages", icon: MessageSquare },
  { label: "SEO Manager", href: "/admin/seo", icon: Globe },
  { label: "Settings", href: "/admin/settings", icon: Settings },
] as const;

export function AdminShell({
  admin,
  initialUnreadCount,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const unreadCount = initialUnreadCount;

  useRealtimeInquiries({
    enabled: true,
    onInsert: (inquiry) => {
      toast.info(`New inquiry from ${inquiry.full_name}`, {
        description: inquiry.event_type || inquiry.mobile_number,
        action: {
          label: "View",
          onClick: () => router.push("/admin/messages"),
        },
      });
      router.refresh();
    },
    onUpdate: () => {
      router.refresh();
    },
    onDelete: () => {
      router.refresh();
    },
  });

  return (
    <div className="flex min-h-screen bg-[#F8F9FC] text-gray-900">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-gray-200 px-5">
          <Link href="/admin/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#6038F5] text-white">
              <Camera className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Mahesh Tone
              </p>
              <p className="text-[11px] text-gray-500">Studio Admin</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-md p-1 text-gray-500 hover:bg-gray-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const isMessages = item.href === "/admin/messages";

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#6038F5]/10 text-[#6038F5]"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {isMessages && unreadCount > 0 ? (
                  <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-[#6038F5] px-1.5 py-0.5 text-[11px] font-semibold text-white">
                    {unreadCount}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-gray-200 p-3">
          <div className="mb-3 rounded-lg bg-gray-50 px-3 py-2">
            <p className="truncate text-xs font-medium text-gray-900">
              {admin.full_name || "Studio Administrator"}
            </p>
            <p className="truncate text-[11px] text-gray-500">{admin.email}</p>
          </div>
          <form action={logoutAdminAction}>
            <button
              type="submit"
              className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </form>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-gray-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="shrink-0 rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="truncate text-sm font-medium text-gray-500">
              <span className="hidden sm:inline">Mahesh Tone Photography · </span>
              Admin Panel
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href="/admin/messages"
              className="relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 sm:px-3"
            >
              <MessageSquare className="h-3.5 w-3.5 shrink-0 text-[#6038F5]" />
              <span className="hidden xs:inline sm:inline">Messages</span>
              {unreadCount > 0 && (
                <span className="ml-0.5 rounded-full bg-[#6038F5] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#6038F5] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#4E2AD8] sm:px-3"
            >
              <span>View Website</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
