import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { AdminUser } from "@/types/database";

export async function getCurrentAdmin(): Promise<{
  admin: AdminUser | null;
  error?: string;
}> {
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    return { admin: null, error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { admin: null };
  }

  const { data: adminRecord, error: dbError } = await supabase
    .from("admin_users")
    .select("*")
    .eq("id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (dbError || !adminRecord) {
    return { admin: null, error: "Unauthorized administrator account." };
  }

  return { admin: adminRecord as AdminUser };
}

export async function requireAdmin() {
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    throw new Error("Supabase is not configured.");
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Authentication required.");
  }

  const { data: adminRecord, error: dbError } = await supabase
    .from("admin_users")
    .select("*")
    .eq("id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (dbError || !adminRecord) {
    throw new Error("Unauthorized: active administrator access required.");
  }

  return {
    supabase,
    user,
    admin: adminRecord as AdminUser,
  };
}
