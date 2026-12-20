import { DEFAULT_SERVICES } from "@/lib/defaults";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/services/auth.service";
import type { ServiceItem } from "@/types/database";
import type {
  ServiceInput,
  ServiceUpdateInput,
} from "@/validations/content.schema";

export async function getPublishedServices(): Promise<ServiceItem[]> {
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    return DEFAULT_SERVICES;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error || !data) {
      return DEFAULT_SERVICES;
    }

    return data as ServiceItem[];
  } catch {
    return DEFAULT_SERVICES;
  }
}

export async function getAllServicesForAdmin(): Promise<ServiceItem[]> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data as ServiceItem[]) ?? [];
}

export async function createService(input: ServiceInput): Promise<ServiceItem> {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("services")
    .insert({
      title: input.title,
      description: input.description,
      image_url: input.image_url || null,
      storage_path: input.storage_path || null,
      display_order: input.display_order,
      is_published: input.is_published,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as ServiceItem;
}

export async function updateService(
  input: ServiceUpdateInput
): Promise<ServiceItem> {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("services")
    .update({
      title: input.title,
      description: input.description,
      image_url: input.image_url || null,
      storage_path: input.storage_path || null,
      display_order: input.display_order,
      is_published: input.is_published,
    })
    .eq("id", input.id)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as ServiceItem;
}

export async function deleteService(id: string): Promise<void> {
  const { supabase } = await requireAdmin();

  const { data: existing } = await supabase
    .from("services")
    .select("storage_path")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("services").delete().eq("id", id);
  if (error) {
    throw new Error(error.message);
  }

  if (existing?.storage_path) {
    const { error: storageError } = await supabase.storage
      .from("services")
      .remove([existing.storage_path]);
    if (storageError) {
      console.error("Failed to remove service image:", storageError.message);
    }
  }
}

export async function reorderServices(
  items: Array<{ id: string; display_order: number }>
): Promise<void> {
  const { supabase } = await requireAdmin();

  await Promise.all(
    items.map(async (item) => {
      const { error } = await supabase
        .from("services")
        .update({ display_order: item.display_order })
        .eq("id", item.id);
      if (error) throw new Error(error.message);
    })
  );
}
