import { SeoManager } from "@/components/admin/seo-manager";
import { getSiteBaseUrl } from "@/lib/seo";
import { getAllBlogPostsForAdmin } from "@/services/blog.service";
import { getAllGalleryImagesForAdmin } from "@/services/gallery.service";
import { getAllSeoMetadataForAdmin } from "@/services/seo.service";
import { getAdminSiteSettings } from "@/services/settings.service";

export const dynamic = "force-dynamic";

export default async function AdminSeoPage() {
  const [seoPages, settings, images, blogResult] = await Promise.all([
    getAllSeoMetadataForAdmin(),
    getAdminSiteSettings(),
    getAllGalleryImagesForAdmin(),
    getAllBlogPostsForAdmin(),
  ]);

  return (
    <SeoManager
      initialSeoPages={seoPages}
      initialSettings={settings}
      initialImages={images}
      initialBlogPosts={blogResult.posts}
      blogTableReady={blogResult.tableReady}
      siteUrl={getSiteBaseUrl()}
    />
  );
}
