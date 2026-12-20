"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSiteBaseUrl } from "@/lib/seo";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/services/auth.service";
import type { ActionResult, AdminUser } from "@/types/database";
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  updateAdminProfileSchema,
} from "@/validations/auth.schema";

export async function loginAdminAction(
  values: unknown
): Promise<ActionResult<{ redirectTo: string }>> {
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    return {
      success: false,
      error:
        "Supabase credentials are not configured yet. Update .env.local to sign in.",
    };
  }

  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please check your email and password.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return {
      success: false,
      error: "Invalid email or password.",
    };
  }

  const { data: adminRecord, error: adminError } = await supabase
    .from("admin_users")
    .select("id, is_active")
    .eq("id", data.user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (adminError || !adminRecord) {
    await supabase.auth.signOut();
    return {
      success: false,
      error: "This account is not authorised for administrator access.",
    };
  }

  revalidatePath("/admin", "layout");
  return {
    success: true,
    data: { redirectTo: "/admin/dashboard" },
  };
}

export async function logoutAdminAction(): Promise<void> {
  const { isConfigured } = getSupabaseConfig();
  if (isConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  revalidatePath("/admin", "layout");
  redirect("/admin/login");
}

export async function requestPasswordResetAction(
  values: unknown
): Promise<ActionResult> {
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    return {
      success: false,
      error: "Supabase credentials are not configured yet.",
    };
  }

  const parsed = forgotPasswordSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please enter a valid email address.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const headerStore = await headers();
  const origin = headerStore.get("origin") ?? getSiteBaseUrl();

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    {
      redirectTo: `${origin}/api/auth/callback?next=/admin/reset-password`,
    }
  );

  if (error) {
    return {
      success: false,
      error: "Unable to send password reset email. Please try again later.",
    };
  }

  return { success: true };
}

export async function resetPasswordAction(
  values: unknown
): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the password fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.auth.updateUser({
      password: parsed.data.password,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Failed to update password.",
    };
  }
}

export async function updateAdminProfileAction(
  values: unknown
): Promise<ActionResult<AdminUser>> {
  const parsed = updateAdminProfileSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please enter a valid full name.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const { supabase, admin } = await requireAdmin();
    const { data, error } = await supabase
      .from("admin_users")
      .update({ full_name: parsed.data.full_name })
      .eq("id", admin.id)
      .select("*")
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath("/admin", "layout");
    revalidatePath("/admin/settings");
    return { success: true, data: data as AdminUser };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Failed to update profile.",
    };
  }
}
