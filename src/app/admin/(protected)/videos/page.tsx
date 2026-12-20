import { VideosManager } from "@/components/admin/videos-manager";
import { getAllVideosForAdmin } from "@/services/video.service";

export const dynamic = "force-dynamic";

export default async function AdminVideosPage() {
  const videos = await getAllVideosForAdmin();
  return <VideosManager initialVideos={videos} />;
}
