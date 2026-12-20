import { DEFAULT_SEO_METADATA } from "@/lib/seo";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/services/auth.service";
import {
  SEO_PAGE_KEYS,
  type SeoMetadataRecord,
  type SeoPageKey,
} from "@/types/database";
import type {
  GlobalSeoSettingsInput,
  SeoMetadataInput,
} from "@/validations/seo.schema";

export async function getPublicSeoMetadata(
  pageKey: SeoPageKey
): Promise<SeoMetadataRecord> {
  const fallback = DEFAULT_SEO_METADATA[pageKey];
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    return fallback;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("seo_metadata")
      .select("*")
      .eq("page_key", pageKey)
      .maybeSingle();

    if (error || !data) {
      return fallback;
    }

    return data as SeoMetadataRecord;
  } catch {
    return fallback;
  }
}

export async function getAllSeoMetadataForAdmin(): Promise<SeoMetadataRecord[]> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("seo_metadata").select("*");

  if (error) {
    if (error.code === "PGRST205" || error.message.includes("seo_metadata")) {
      return SEO_PAGE_KEYS.map((key) => DEFAULT_SEO_METADATA[key]);
    }
    throw new Error(error.message);
  }

  const byKey = new Map(
    ((data as SeoMetadataRecord[]) ?? []).map((row) => [row.page_key, row])
  );

  return SEO_PAGE_KEYS.map((key) => byKey.get(key) ?? DEFAULT_SEO_METADATA[key]);
}

export async function upsertSeoMetadata(
  input: SeoMetadataInput
): Promise<SeoMetadataRecord> {
  const { supabase } = await requireAdmin();

  const payload = {
    page_key: input.page_key,
    seo_title: input.seo_title,
    meta_description: input.meta_description,
    canonical_url: input.canonical_url || null,
    og_title: input.og_title || null,
    og_description: input.og_description || null,
    og_image_url: input.og_image_url || null,
    keywords: input.keywords || null,
    robots_index: input.robots_index,
    robots_follow: input.robots_follow,
  };

  const { data, error } = await supabase
    .from("seo_metadata")
    .upsert(payload, { onConflict: "page_key" })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as SeoMetadataRecord;
}

export async function updateGlobalSeoSettings(
  input: GlobalSeoSettingsInput
): Promise<void> {
  const { supabase } = await requireAdmin();

  const { data: existing } = await supabase
    .from("site_settings")
    .select("id")
    .limit(1)
    .maybeSingle();

  if (!existing?.id) {
    throw new Error("Site settings row not found.");
  }

  const { error } = await supabase
    .from("site_settings")
    .update({
      business_description: input.business_description || null,
      default_og_image_url: input.default_og_image_url || null,
    })
    .eq("id", existing.id);

  if (error) {
    throw new Error(error.message);
  }
}
