import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/services/auth.service";

export default async function AdminIndexPage() {
  const { admin } = await getCurrentAdmin();
  if (admin) {
    redirect("/admin/dashboard");
  }
  redirect("/admin/login");
}
