import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { getCurrentAdmin } from "@/services/auth.service";
import { getAdminInquiries } from "@/services/inquiry.service";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { admin } = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  let unreadCount = 0;
  try {
    const inquiries = await getAdminInquiries();
    unreadCount = inquiries.filter((inq) => !inq.is_read).length;
  } catch {
    unreadCount = 0;
  }

  return (
    <AdminShell admin={admin} initialUnreadCount={unreadCount}>
      {children}
    </AdminShell>
  );
}
