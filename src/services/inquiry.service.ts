import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/services/auth.service";
import {
  INQUIRY_STATUSES,
  type DashboardMetrics,
  type Inquiry,
  type InquiryStatus,
} from "@/types/database";
import type { InquiryInput } from "@/validations/inquiry.schema";

export async function submitPublicInquiry(input: InquiryInput): Promise<void> {
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    throw new Error(
      "Booking system is not yet connected. Please configure Supabase credentials."
    );
  }

  const supabase = await createClient();

  const { error } = await supabase.from("inquiries").insert({
    full_name: input.full_name,
    mobile_number: input.mobile_number,
    email: input.email || null,
    event_type: input.event_type || null,
    event_date: input.event_date || null,
    event_venue: input.event_venue || null,
    message: input.message || null,
    status: "new",
    is_read: false,
  });

  if (error) {
    throw new Error("Could not submit your inquiry. Please try again.");
  }
}

export async function createAdminInquiry(input: InquiryInput): Promise<Inquiry> {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("inquiries")
    .insert({
      full_name: input.full_name,
      mobile_number: input.mobile_number,
      email: input.email || null,
      event_type: input.event_type || null,
      event_date: input.event_date || null,
      event_venue: input.event_venue || null,
      message: input.message || null,
      status: "new",
      is_read: false,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Inquiry;
}

export async function markAllInquiriesAsRead(): Promise<void> {
  const { supabase } = await requireAdmin();

  const { error: readNewError } = await supabase
    .from("inquiries")
    .update({ is_read: true, status: "read" })
    .eq("is_read", false)
    .eq("status", "new");

  if (readNewError) {
    throw new Error(readNewError.message);
  }

  const { error: readOtherError } = await supabase
    .from("inquiries")
    .update({ is_read: true })
    .eq("is_read", false);

  if (readOtherError) {
    throw new Error(readOtherError.message);
  }
}

export async function getAdminInquiries(): Promise<Inquiry[]> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("inquiries")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data as Inquiry[]) ?? [];
}

export async function getInquiryById(id: string): Promise<Inquiry | null> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("inquiries")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return (data as Inquiry | null) ?? null;
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus,
  isRead?: boolean
): Promise<Inquiry> {
  const { supabase } = await requireAdmin();

  const updatePayload: { status: InquiryStatus; is_read?: boolean } = {
    status,
  };

  if (typeof isRead === "boolean") {
    updatePayload.is_read = isRead;
  } else if (status !== "new") {
    updatePayload.is_read = true;
  }

  const { data, error } = await supabase
    .from("inquiries")
    .update(updatePayload)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Inquiry;
}

export async function markInquiryAsRead(id: string): Promise<Inquiry> {
  const { supabase } = await requireAdmin();

  const { data: current } = await supabase
    .from("inquiries")
    .select("status")
    .eq("id", id)
    .maybeSingle();

  const nextStatus: InquiryStatus =
    current?.status === "new" ? "read" : (current?.status as InquiryStatus) ?? "read";

  const { data, error } = await supabase
    .from("inquiries")
    .update({ is_read: true, status: nextStatus })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Inquiry;
}

export async function deleteInquiry(id: string): Promise<void> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("inquiries").delete().eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const { supabase } = await requireAdmin();

  const [imagesRes, videosRes, inquiriesRes, visitsRes] = await Promise.all([
    supabase.from("gallery_images").select("id, is_published"),
    supabase.from("gallery_videos").select("id, is_published"),
    supabase.from("inquiries").select("id, status, is_read"),
    supabase.from("site_visits").select("id", { count: "exact", head: true }),
  ]);

  if (imagesRes.error) throw new Error(imagesRes.error.message);
  if (videosRes.error) throw new Error(videosRes.error.message);
  if (inquiriesRes.error) throw new Error(inquiriesRes.error.message);

  const analyticsConfigured = !visitsRes.error;
  const totalSiteViews = analyticsConfigured ? visitsRes.count ?? 0 : 0;

  const images = imagesRes.data ?? [];
  const videos = videosRes.data ?? [];
  const inquiries = inquiriesRes.data ?? [];

  const statusCounts = new Map<string, number>();
  for (const status of INQUIRY_STATUSES) {
    statusCounts.set(status, 0);
  }

  let unreadInquiries = 0;
  for (const row of inquiries) {
    if (!row.is_read) unreadInquiries += 1;
    statusCounts.set(row.status, (statusCounts.get(row.status) ?? 0) + 1);
  }

  return {
    totalSiteViews,
    analyticsConfigured,
    totalGalleryImages: images.length,
    publishedGalleryImages: images.filter((img) => img.is_published).length,
    totalVideos: videos.length,
    publishedVideos: videos.filter((vid) => vid.is_published).length,
    totalInquiries: inquiries.length,
    unreadInquiries,
    newInquiries: statusCounts.get("new") ?? 0,
    contactedInquiries: statusCounts.get("contacted") ?? 0,
    completedInquiries: statusCounts.get("completed") ?? 0,
    inquiriesByStatus: INQUIRY_STATUSES.map((status) => ({
      status: status.charAt(0).toUpperCase() + status.slice(1),
      count: statusCounts.get(status) ?? 0,
    })),
  };
}
