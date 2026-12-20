import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/services/auth.service";
import type { BlogPost } from "@/types/database";
import type { BlogPostInput, BlogPostUpdateInput } from "@/validations/seo.schema";

export async function getPublishedBlogPosts(): Promise<BlogPost[]> {
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    return [];
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("is_published", true)
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (error || !data) {
      return [];
    }

    return data as BlogPost[];
  } catch {
    return [];
  }
}

export async function getPublishedBlogPostBySlug(
  slug: string
): Promise<BlogPost | null> {
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    return null;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return data as BlogPost;
  } catch {
    return null;
  }
}

export async function getAllBlogPostsForAdmin(): Promise<{
  posts: BlogPost[];
  tableReady: boolean;
}> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("blog_posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    if (error.code === "PGRST205" || error.message.includes("blog_posts")) {
      return { posts: [], tableReady: false };
    }
    throw new Error(error.message);
  }

  return { posts: (data as BlogPost[]) ?? [], tableReady: true };
}

export async function createBlogPost(input: BlogPostInput): Promise<BlogPost> {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("blog_posts")
    .insert({
      title: input.title,
      slug: input.slug,
      excerpt: input.excerpt || null,
      content: input.content,
      cover_image_url: input.cover_image_url || null,
      cover_image_alt: input.cover_image_alt || null,
      category: input.category || "Wedding Planning",
      seo_title: input.seo_title || null,
      seo_description: input.seo_description || null,
      is_published: input.is_published,
      published_at: input.is_published ? new Date().toISOString() : null,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as BlogPost;
}

export async function updateBlogPost(
  input: BlogPostUpdateInput
): Promise<BlogPost> {
  const { supabase } = await requireAdmin();

  const { data: existing } = await supabase
    .from("blog_posts")
    .select("published_at")
    .eq("id", input.id)
    .maybeSingle();

  const publishedAt = input.is_published
    ? existing?.published_at || new Date().toISOString()
    : null;

  const { data, error } = await supabase
    .from("blog_posts")
    .update({
      title: input.title,
      slug: input.slug,
      excerpt: input.excerpt || null,
      content: input.content,
      cover_image_url: input.cover_image_url || null,
      cover_image_alt: input.cover_image_alt || null,
      category: input.category || "Wedding Planning",
      seo_title: input.seo_title || null,
      seo_description: input.seo_description || null,
      is_published: input.is_published,
      published_at: publishedAt,
    })
    .eq("id", input.id)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as BlogPost;
}

export async function deleteBlogPost(id: string): Promise<void> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("blog_posts").delete().eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}
