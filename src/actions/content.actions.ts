"use server";

import { revalidatePath } from "next/cache";
import { updateWebsiteContent } from "@/services/content.service";
import {
  createService,
  deleteService,
  reorderServices,
  updateService,
} from "@/services/services.service";
import type { ActionResult, ServiceItem, WebsiteContent } from "@/types/database";
import {
  serviceSchema,
  serviceUpdateSchema,
  websiteContentSchema,
} from "@/validations/content.schema";
import { galleryReorderSchema } from "@/validations/gallery.schema";

export async function updateWebsiteContentAction(
  values: unknown
): Promise<ActionResult<WebsiteContent>> {
  const parsed = websiteContentSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please check the content fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = await updateWebsiteContent(parsed.data);
    revalidatePath("/");
    revalidatePath("/admin/content");
    return { success: true, data: updated };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to save content.",
    };
  }
}

export async function createServiceAction(
  values: unknown
): Promise<ActionResult<ServiceItem>> {
  const parsed = serviceSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please check the service details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const created = await createService(parsed.data);
    revalidatePath("/");
    revalidatePath("/admin/services");
    return { success: true, data: created };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to create service.",
    };
  }
}

export async function updateServiceAction(
  values: unknown
): Promise<ActionResult<ServiceItem>> {
  const parsed = serviceUpdateSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please check the service details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = await updateService(parsed.data);
    revalidatePath("/");
    revalidatePath("/admin/services");
    return { success: true, data: updated };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update service.",
    };
  }
}

export async function deleteServiceAction(id: string): Promise<ActionResult> {
  try {
    await deleteService(id);
    revalidatePath("/");
    revalidatePath("/admin/services");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to delete service.",
    };
  }
}

export async function reorderServicesAction(
  values: unknown
): Promise<ActionResult> {
  const parsed = galleryReorderSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, error: "Invalid reorder payload." };
  }

  try {
    await reorderServices(parsed.data.items);
    revalidatePath("/");
    revalidatePath("/admin/services");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to reorder services.",
    };
  }
}
