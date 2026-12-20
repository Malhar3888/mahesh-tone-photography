import { SettingsManager } from "@/components/admin/settings-manager";
import { requireAdmin } from "@/services/auth.service";
import { getAdminSiteSettings } from "@/services/settings.service";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [{ admin }, settings] = await Promise.all([
    requireAdmin(),
    getAdminSiteSettings(),
  ]);

  return <SettingsManager initialSettings={settings} admin={admin} />;
}
