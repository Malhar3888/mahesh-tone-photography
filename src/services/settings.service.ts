import { DEFAULT_SITE_SETTINGS } from "@/lib/defaults";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/services/auth.service";
import type { SiteSettings } from "@/types/database";
import type {
  SiteSettingsInput,
  WatermarkSettingsInput,
} from "@/validations/settings.schema";

export async function getPublicSiteSettings(): Promise<SiteSettings> {
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    return DEFAULT_SITE_SETTINGS;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (error || !data) {
      return DEFAULT_SITE_SETTINGS;
    }

    return data as SiteSettings;
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function getAdminSiteSettings(): Promise<SiteSettings> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return (data as SiteSettings | null) ?? DEFAULT_SITE_SETTINGS;
}

export async function updateSiteSettings(
  input: SiteSettingsInput
): Promise<SiteSettings> {
  const { supabase } = await requireAdmin();

  const basePayload = {
    business_name: input.business_name,
    owner_name: input.owner_name,
    tagline: input.tagline,
    experience_years: input.experience_years,
    location: input.location,
    mobile_number: input.mobile_number || null,
    whatsapp_number: input.whatsapp_number || null,
    email: input.email || null,
    address: input.address || null,
    google_maps_url: input.google_maps_url || null,
    google_maps_embed_url: input.google_maps_embed_url || null,
    logo_url: input.logo_url || null,
    hero_image_url: input.hero_image_url || null,
    about_image_url: input.about_image_url || null,
    instagram_url: input.instagram_url || null,
    facebook_url: input.facebook_url || null,
    youtube_url: input.youtube_url || null,
    footer_text: input.footer_text || null,
    seo_title: input.seo_title || null,
    seo_description: input.seo_description || null,
    seo_keywords: input.seo_keywords || null,
  };

  const payload =
    typeof input.watermark_enabled === "boolean"
      ? {
          ...basePayload,
          watermark_enabled: input.watermark_enabled,
          watermark_text: input.watermark_text || input.business_name,
        }
      : basePayload;

  const { data: existing } = await supabase
    .from("site_settings")
    .select("id")
    .limit(1)
    .maybeSingle();

  if (existing?.id) {
    let { data, error } = await supabase
      .from("site_settings")
      .update(payload)
      .eq("id", existing.id)
      .select("*")
      .single();

    if (
      error &&
      typeof input.watermark_enabled === "boolean" &&
      (error.code === "PGRST204" ||
        error.code === "42703" ||
        error.message.includes("watermark_"))
    ) {
      const retry = await supabase
        .from("site_settings")
        .update(basePayload)
        .eq("id", existing.id)
        .select("*")
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) throw new Error(error.message);
    return data as SiteSettings;
  }

  const { data, error } = await supabase
    .from("site_settings")
    .insert(payload)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data as SiteSettings;
}

export async function updateWatermarkSettings(
  input: WatermarkSettingsInput
): Promise<SiteSettings> {
  const { supabase } = await requireAdmin();

  const { data: existing } = await supabase
    .from("site_settings")
    .select("id")
    .limit(1)
    .maybeSingle();

  if (!existing?.id) {
    throw new Error("Site settings record not found.");
  }

  const { data, error } = await supabase
    .from("site_settings")
    .update({
      watermark_enabled: input.watermark_enabled,
      watermark_text: input.watermark_text || "Mahesh Tone Photography",
    })
    .eq("id", existing.id)
    .select("*")
    .single();

  if (error) {
    if (
      error.code === "PGRST204" ||
      error.code === "42703" ||
      error.message.includes("watermark_")
    ) {
      throw new Error(
        "Run supabase/migrations/015_add_watermark_settings.sql in Supabase SQL Editor to enable persistent watermark toggling."
      );
    }
    throw new Error(error.message);
  }

  return data as SiteSettings;
}
