"use server";

import { revalidatePath } from "next/cache";
import {
  createBlogPost,
  deleteBlogPost,
  updateBlogPost,
} from "@/services/blog.service";
import {
  updateGlobalSeoSettings,
  upsertSeoMetadata,
} from "@/services/seo.service";
import type { ActionResult, BlogPost, SeoMetadataRecord } from "@/types/database";
import {
  blogPostSchema,
  blogPostUpdateSchema,
  globalSeoSettingsSchema,
  seoMetadataSchema,
} from "@/validations/seo.schema";

export async function upsertSeoMetadataAction(
  values: unknown
): Promise<ActionResult<SeoMetadataRecord>> {
  const parsed = seoMetadataSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the SEO metadata fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const saved = await upsertSeoMetadata(parsed.data);
    revalidatePath("/", "layout");
    revalidatePath("/blog");
    revalidatePath("/admin/seo");
    return { success: true, data: saved };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Failed to save SEO metadata.",
    };
  }
}

export async function updateGlobalSeoSettingsAction(
  values: unknown
): Promise<ActionResult> {
  const parsed = globalSeoSettingsSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please check the global SEO fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await updateGlobalSeoSettings(parsed.data);
    revalidatePath("/", "layout");
    revalidatePath("/admin/seo");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Failed to save global SEO settings.",
    };
  }
}

export async function createBlogPostAction(
  values: unknown
): Promise<ActionResult<BlogPost>> {
  const parsed = blogPostSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please check the article fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const created = await createBlogPost(parsed.data);
    revalidatePath("/blog");
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin/seo");
    return { success: true, data: created };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Failed to create article.",
    };
  }
}

export async function updateBlogPostAction(
  values: unknown
): Promise<ActionResult<BlogPost>> {
  const parsed = blogPostUpdateSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please check the article fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = await updateBlogPost(parsed.data);
    revalidatePath("/blog");
    revalidatePath(`/blog/${updated.slug}`);
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin/seo");
    return { success: true, data: updated };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Failed to update article.",
    };
  }
}

export async function deleteBlogPostAction(id: string): Promise<ActionResult> {
  try {
    await deleteBlogPost(id);
    revalidatePath("/blog");
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin/seo");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Failed to delete article.",
    };
  }
}
