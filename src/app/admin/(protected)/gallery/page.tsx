import { GalleryManager } from "@/components/admin/gallery-manager";
import { getAllGalleryImagesForAdmin } from "@/services/gallery.service";

export const dynamic = "force-dynamic";

export default async function AdminGalleryPage() {
  const images = await getAllGalleryImagesForAdmin();

  return <GalleryManager initialImages={images} />;
}
