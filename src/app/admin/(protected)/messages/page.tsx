import { MessagesManager } from "@/components/admin/messages-manager";
import { getAdminInquiries } from "@/services/inquiry.service";
import type { Inquiry } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  let inquiries: Inquiry[] = [];
  let loadError: string | null = null;

  try {
    inquiries = await getAdminInquiries();
  } catch (err) {
    loadError =
      err instanceof Error ? err.message : "Unable to load customer inquiries.";
  }

  return (
    <MessagesManager initialInquiries={inquiries} initialError={loadError} />
  );
}
