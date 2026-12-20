import { DashboardView } from "@/components/admin/dashboard-view";
import { getAllGalleryImagesForAdmin } from "@/services/gallery.service";
import {
  getAdminInquiries,
  getDashboardMetrics,
} from "@/services/inquiry.service";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [metrics, inquiries, images] = await Promise.all([
    getDashboardMetrics(),
    getAdminInquiries(),
    getAllGalleryImagesForAdmin(),
  ]);

  return (
    <DashboardView
      metrics={metrics}
      recentInquiries={inquiries.slice(0, 5)}
      latestImages={images.slice(0, 4)}
    />
  );
}
