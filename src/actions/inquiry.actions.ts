"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import {
  checkRateLimit,
  hasRecentInquiry,
  recordRecentInquiry,
} from "@/lib/rate-limit";
import {
  createAdminInquiry,
  deleteInquiry,
  getAdminInquiries,
  markAllInquiriesAsRead,
  markInquiryAsRead,
  submitPublicInquiry,
  updateInquiryStatus,
} from "@/services/inquiry.service";
import type { ActionResult, Inquiry } from "@/types/database";
import {
  inquirySchema,
  updateInquiryStatusSchema,
} from "@/validations/inquiry.schema";

export async function submitInquiryAction(
  values: unknown
): Promise<ActionResult> {
  const parsed = inquirySchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please check the highlighted form fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  // Honeypot anti-spam check
  if (parsed.data.website && parsed.data.website.length > 0) {
    return { success: true };
  }

  const headerStore = await headers();
  const forwardedFor = headerStore.get("x-forwarded-for");
  const clientIp =
    forwardedFor?.split(",")[0]?.trim() ||
    headerStore.get("x-real-ip") ||
    "unknown";

  const rate = checkRateLimit(`inquiry:${clientIp}`);
  if (!rate.allowed) {
    return {
      success: false,
      error: `Too many requests. Please wait ${rate.retryAfterSeconds} seconds before trying again.`,
    };
  }

  if (hasRecentInquiry(parsed.data.mobile_number, parsed.data.event_date)) {
    return {
      success: false,
      error:
        "We already received an inquiry with this mobile number recently. Please call us directly if urgent.",
    };
  }

  try {
    await submitPublicInquiry(parsed.data);
    recordRecentInquiry(parsed.data.mobile_number, parsed.data.event_date);
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/messages");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Unable to send your inquiry right now. Please try again.",
    };
  }
}

export async function updateInquiryStatusAction(
  values: unknown
): Promise<ActionResult<Inquiry>> {
  const parsed = updateInquiryStatusSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Invalid inquiry update request.",
    };
  }

  try {
    const updated = await updateInquiryStatus(
      parsed.data.id,
      parsed.data.status,
      parsed.data.is_read
    );
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/messages");
    return { success: true, data: updated };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update inquiry.",
    };
  }
}

export async function markInquiryAsReadAction(
  id: string
): Promise<ActionResult<Inquiry>> {
  try {
    const updated = await markInquiryAsRead(id);
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/messages");
    return { success: true, data: updated };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Failed to mark inquiry as read.",
    };
  }
}

export async function deleteInquiryAction(id: string): Promise<ActionResult> {
  try {
    await deleteInquiry(id);
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/messages");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to delete inquiry.",
    };
  }
}

export async function refreshInquiriesAction(): Promise<
  ActionResult<Inquiry[]>
> {
  try {
    const data = await getAdminInquiries();
    return { success: true, data };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load inquiries.",
    };
  }
}

export async function createAdminInquiryAction(
  values: unknown
): Promise<ActionResult<Inquiry>> {
  const parsed = inquirySchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please check the inquiry fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const created = await createAdminInquiry(parsed.data);
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/messages");
    return { success: true, data: created };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to add inquiry.",
    };
  }
}

export async function markAllInquiriesReadAction(): Promise<ActionResult> {
  try {
    await markAllInquiriesAsRead();
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/messages");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Failed to mark all inquiries as read.",
    };
  }
}
