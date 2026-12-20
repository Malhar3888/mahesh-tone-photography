import { ContentEditor } from "@/components/admin/content-editor";
import { getAllWebsiteContentForAdmin } from "@/services/content.service";
import { getAdminSiteSettings } from "@/services/settings.service";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const [settings, sections] = await Promise.all([
    getAdminSiteSettings(),
    getAllWebsiteContentForAdmin(),
  ]);

  return (
    <ContentEditor initialSettings={settings} initialSections={sections} />
  );
}
