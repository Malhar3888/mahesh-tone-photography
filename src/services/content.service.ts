import { DEFAULT_WEBSITE_CONTENT } from "@/lib/defaults";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/services/auth.service";
import type { SectionKey, WebsiteContent } from "@/types/database";
import type { WebsiteContentInput } from "@/validations/content.schema";

export async function getPublishedWebsiteContent(): Promise<
  Record<SectionKey, WebsiteContent>
> {
  const fallback = { ...DEFAULT_WEBSITE_CONTENT };
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    return fallback;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("website_content")
      .select("*")
      .eq("is_published", true);

    if (error || !data) {
      return fallback;
    }

    for (const row of data as WebsiteContent[]) {
      fallback[row.section_key] = row;
    }

    return fallback;
  } catch {
    return fallback;
  }
}

export async function getAllWebsiteContentForAdmin(): Promise<WebsiteContent[]> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("website_content")
    .select("*")
    .order("section_key", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data as WebsiteContent[]) ?? [];
  const byKey = new Map(rows.map((r) => [r.section_key, r]));
  const orderedKeys: SectionKey[] = [
    "home",
    "about",
    "services",
    "gallery",
    "contact",
  ];

  return orderedKeys.map(
    (key) => byKey.get(key) ?? DEFAULT_WEBSITE_CONTENT[key]
  );
}

export async function updateWebsiteContent(
  input: WebsiteContentInput
): Promise<WebsiteContent> {
  const { supabase } = await requireAdmin();

  const payload = {
    section_key: input.section_key,
    title: input.title,
    subtitle: input.subtitle || null,
    description: input.description || null,
    image_url: input.image_url || null,
    button_text: input.button_text || null,
    button_link: input.button_link || null,
    is_published: input.is_published,
  };

  const { data, error } = await supabase
    .from("website_content")
    .upsert(payload, { onConflict: "section_key" })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as WebsiteContent;
}
