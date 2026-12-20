import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { getCurrentAdmin } from "@/services/auth.service";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const { isConfigured } = getSupabaseConfig();

  if (isConfigured) {
    const { admin } = await getCurrentAdmin();
    if (admin) {
      redirect("/admin/dashboard");
    }
  }

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8F9FC]" />}>
      <AdminLoginForm supabaseConfigured={isConfigured} />
    </Suspense>
  );
}
