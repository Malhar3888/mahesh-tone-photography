"use server";

import { revalidatePath } from "next/cache";
import {
  updateSiteSettings,
  updateWatermarkSettings,
} from "@/services/settings.service";
import type { ActionResult, SiteSettings } from "@/types/database";
import {
  siteSettingsSchema,
  watermarkSettingsSchema,
} from "@/validations/settings.schema";

export async function updateSiteSettingsAction(
  values: unknown
): Promise<ActionResult<SiteSettings>> {
  const parsed = siteSettingsSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please check the settings fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = await updateSiteSettings(parsed.data);
    revalidatePath("/", "layout");
    revalidatePath("/admin/settings");
    revalidatePath("/admin/content");
    revalidatePath("/admin/gallery");
    return { success: true, data: updated };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to save settings.",
    };
  }
}

export async function updateWatermarkSettingsAction(
  values: unknown
): Promise<ActionResult<SiteSettings>> {
  const parsed = watermarkSettingsSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please enter valid watermark settings.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = await updateWatermarkSettings(parsed.data);
    revalidatePath("/", "layout");
    revalidatePath("/admin/gallery");
    revalidatePath("/admin/settings");
    return { success: true, data: updated };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Failed to save watermark settings.",
    };
  }
}
