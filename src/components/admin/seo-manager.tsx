"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Image as ImageIcon,
  Loader2,
  Plus,
  Save,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { updateGalleryImageAction } from "@/actions/gallery.actions";
import {
  createBlogPostAction,
  deleteBlogPostAction,
  updateBlogPostAction,
  updateGlobalSeoSettingsAction,
  upsertSeoMetadataAction,
} from "@/actions/seo.actions";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type {
  BlogPost,
  GalleryImage,
  SeoMetadataRecord,
  SeoPageKey,
  SiteSettings,
} from "@/types/database";

interface SeoManagerProps {
  initialSeoPages: SeoMetadataRecord[];
  initialSettings: SiteSettings;
  initialImages: GalleryImage[];
  initialBlogPosts: BlogPost[];
  blogTableReady: boolean;
  siteUrl: string;
}

const PAGE_LABELS: Record<SeoPageKey, string> = {
  home: "Homepage",
  about: "About Us",
  services: "Services",
  gallery: "Our Work / Gallery",
  contact: "Contact",
  blog: "Blog / Journal",
};

const SUGGESTED_BLOG_TOPICS = [
  {
    title: "How to Choose a Wedding Photographer in Satara",
    slug: "how-to-choose-a-wedding-photographer-in-satara",
    category: "Wedding Planning",
    excerpt:
      "Practical tips for families in Satara on selecting an experienced wedding photographer and videographer for your celebration.",
    content:
      "Choosing a wedding photographer in Satara starts with looking at complete wedding stories rather than just a few highlight portraits.\n\nLook for a team that understands Maharashtrian wedding rituals, family traditions, and natural candid moments so nothing feels staged or rushed.\n\nWith 28 years of experience across Satara, Wai, Karad, and nearby regions, Mahesh Tone Photography focuses on capturing rituals, relatives, and genuine emotions honestly.",
  },
  {
    title: "Important Moments to Capture During a Maharashtrian Wedding",
    slug: "important-moments-maharashtrian-wedding",
    category: "Ceremonies",
    excerpt:
      "From Haldi and Sakhar Puda to Antarpat and Saptapadi, a guide to the rituals that make Maharashtrian weddings unforgettable.",
    content:
      "A Maharashtrian wedding is rich with warmth, laughter, and meaningful family rituals.\n\nFrom early morning Haldi ceremonies and Seemant Pujan to the emotional moment when the Antarpat is lowered and Mangalashtak begins, careful timing ensures every family member is part of the story.\n\nDiscuss your ceremony timeline with your photography and cinematic video team in advance so every tradition is preserved naturally.",
  },
  {
    title: "How to Prepare for Your Engagement Photoshoot",
    slug: "how-to-prepare-for-engagement-photoshoot",
    category: "Engagements",
    excerpt:
      "Simple wardrobe, lighting, and location tips for relaxed, timeless engagement photographs.",
    content:
      "An engagement photoshoot is your opportunity to get comfortable in front of the camera before the wedding day.\n\nChoose outfits with complementary tones, schedule the session around soft morning or golden-hour light, and pick a setting where you both feel relaxed.\n\nAt Mahesh Tone Photography, we keep sessions unhurried so your expressions feel natural and genuine.",
  },
] as const;

export function SeoManager({
  initialSeoPages,
  initialSettings,
  initialImages,
  initialBlogPosts,
  blogTableReady,
  siteUrl,
}: SeoManagerProps) {
  const router = useRouter();
  const [seoPages, setSeoPages] =
    useState<SeoMetadataRecord[]>(initialSeoPages);
  const [activeKey, setActiveKey] = useState<SeoPageKey>("home");
  const [savingPage, setSavingPage] = useState(false);

  const [businessDescription, setBusinessDescription] = useState(
    initialSettings.business_description ?? ""
  );
  const [defaultOgImage, setDefaultOgImage] = useState(
    initialSettings.default_og_image_url ?? ""
  );
  const [savingGlobal, setSavingGlobal] = useState(false);

  const [images, setImages] = useState<GalleryImage[]>(initialImages);
  const [savingImageId, setSavingImageId] = useState<string | null>(null);

  const [posts, setPosts] = useState<BlogPost[]>(initialBlogPosts);
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newCategory, setNewCategory] = useState("Wedding Planning");
  const [newExcerpt, setNewExcerpt] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newSeoTitle, setNewSeoTitle] = useState("");
  const [newSeoDesc, setNewSeoDesc] = useState("");
  const [creatingPost, setCreatingPost] = useState(false);

  const currentSeo = useMemo(
    () => seoPages.find((p) => p.page_key === activeKey) ?? seoPages[0],
    [seoPages, activeKey]
  );

  const updateCurrentSeo = (patch: Partial<SeoMetadataRecord>) => {
    setSeoPages((prev) =>
      prev.map((p) => (p.page_key === activeKey ? { ...p, ...patch } : p))
    );
  };

  const warnings = useMemo(() => {
    const list: string[] = [];
    for (const page of seoPages) {
      if (!page.seo_title || page.seo_title.trim().length < 20) {
        list.push(`${PAGE_LABELS[page.page_key]}: SEO title is short or missing.`);
      }
      if (page.seo_title && page.seo_title.length > 65) {
        list.push(
          `${PAGE_LABELS[page.page_key]}: SEO title exceeds 65 characters (${page.seo_title.length}).`
        );
      }
      if (!page.meta_description || page.meta_description.trim().length < 50) {
        list.push(
          `${PAGE_LABELS[page.page_key]}: Meta description is short or missing.`
        );
      }
    }
    if (!defaultOgImage && !initialSettings.hero_image_url) {
      list.push(
        "No Default Open Graph / Social Sharing image is uploaded yet."
      );
    }
    const missingAltCount = images.filter(
      (i) => !i.alt_text || i.alt_text.trim().length < 5
    ).length;
    if (missingAltCount > 0) {
      list.push(
        `${missingAltCount} portfolio image(s) have short or missing alt text.`
      );
    }
    return list;
  }, [seoPages, defaultOgImage, initialSettings.hero_image_url, images]);

  const handleSavePageSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentSeo) return;

    setSavingPage(true);
    const res = await upsertSeoMetadataAction({
      page_key: currentSeo.page_key,
      seo_title: currentSeo.seo_title,
      meta_description: currentSeo.meta_description,
      canonical_url: currentSeo.canonical_url ?? "",
      og_title: currentSeo.og_title ?? "",
      og_description: currentSeo.og_description ?? "",
      og_image_url: currentSeo.og_image_url ?? "",
      keywords: currentSeo.keywords ?? "",
      robots_index: currentSeo.robots_index,
      robots_follow: currentSeo.robots_follow,
    });
    setSavingPage(false);

    if (!res.success || !res.data) {
      toast.error(res.error || "Could not save SEO metadata.");
      return;
    }

    setSeoPages((prev) =>
      prev.map((p) => (p.page_key === res.data!.page_key ? res.data! : p))
    );
    router.refresh();
    toast.success(`${PAGE_LABELS[currentSeo.page_key]} SEO metadata saved.`);
  };

  const handleSaveGlobalSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGlobal(true);
    const res = await updateGlobalSeoSettingsAction({
      business_description: businessDescription,
      default_og_image_url: defaultOgImage,
    });
    setSavingGlobal(false);

    if (!res.success) {
      toast.error(res.error || "Failed to save global SEO settings.");
      return;
    }

    router.refresh();
    toast.success("Global SEO defaults saved.");
  };

  const handleSaveImageAlt = async (img: GalleryImage) => {
    setSavingImageId(img.id);
    const res = await updateGalleryImageAction({
      id: img.id,
      title: img.title,
      description: img.description ?? "",
      category: img.category,
      alt_text: img.alt_text,
      display_order: img.display_order,
      is_featured: img.is_featured,
      is_published: img.is_published,
    });
    setSavingImageId(null);

    if (!res.success || !res.data) {
      toast.error(res.error || "Failed to update image alt text.");
      return;
    }

    setImages((prev) =>
      prev.map((item) => (item.id === img.id ? res.data! : item))
    );
    router.refresh();
    toast.success(`Updated alt text for "${img.title}".`);
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingPost(true);
    const res = await createBlogPostAction({
      title: newTitle,
      slug: newSlug,
      category: newCategory,
      excerpt: newExcerpt,
      content: newContent,
      seo_title: newSeoTitle,
      seo_description: newSeoDesc,
      is_published: false, // Always require explicit admin approval before publishing
    });
    setCreatingPost(false);

    if (!res.success || !res.data) {
      toast.error(res.error || "Failed to save draft article.");
      return;
    }

    setPosts((prev) => [res.data!, ...prev]);
    setNewTitle("");
    setNewSlug("");
    setNewExcerpt("");
    setNewContent("");
    setNewSeoTitle("");
    setNewSeoDesc("");
    router.refresh();
    toast.success("Draft article saved. Approve & publish when ready.");
  };

  const handleTogglePostPublish = async (post: BlogPost) => {
    const res = await updateBlogPostAction({
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt ?? "",
      content: post.content,
      cover_image_url: post.cover_image_url ?? "",
      cover_image_alt: post.cover_image_alt ?? "",
      category: post.category ?? "Wedding Planning",
      seo_title: post.seo_title ?? "",
      seo_description: post.seo_description ?? "",
      is_published: !post.is_published,
    });

    if (!res.success || !res.data) {
      toast.error(res.error || "Could not update article status.");
      return;
    }

    setPosts((prev) =>
      prev.map((item) => (item.id === post.id ? res.data! : item))
    );
    router.refresh();
    toast.success(
      res.data.is_published
        ? "Article approved & published to /blog."
        : "Article moved back to draft."
    );
  };

  const handleDeletePost = async (id: string) => {
    if (!window.confirm("Delete this article permanently?")) return;
    const res = await deleteBlogPostAction(id);
    if (!res.success) {
      toast.error(res.error || "Could not delete article.");
      return;
    }
    setPosts((prev) => prev.filter((p) => p.id !== id));
    router.refresh();
    toast.success("Article deleted.");
  };

  const previewUrl =
    currentSeo?.canonical_url ||
    `${siteUrl}${activeKey === "home" ? "" : activeKey === "blog" ? "/blog" : `/#${activeKey}`}`;
  const previewOgImage =
    currentSeo?.og_image_url ||
    defaultOgImage ||
    initialSettings.hero_image_url ||
    "";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">SEO Management</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage search titles, meta descriptions, social previews, image alt text, and approved blog drafts.
        </p>
      </div>

      {/* Missing Metadata Warnings */}
      {warnings.length > 0 ? (
        <Card className="border-amber-200 bg-amber-50/70">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm text-amber-900">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              SEO Recommendations ({warnings.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-xs text-amber-900">
            {warnings.map((w, idx) => (
              <p key={idx}>• {w}</p>
            ))}
          </CardContent>
        </Card>
      ) : (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          All core SEO metadata checks look healthy.
        </div>
      )}

      <Tabs defaultValue="pages">
        <TabsList className="flex-wrap">
          <TabsTrigger value="pages">Page Metadata &amp; Previews</TabsTrigger>
          <TabsTrigger value="global">Global &amp; Social Defaults</TabsTrigger>
          <TabsTrigger value="alt-text">
            Image Alt Text ({images.length})
          </TabsTrigger>
          <TabsTrigger value="blog">
            Local SEO Blog ({posts.length})
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: PAGE METADATA */}
        <TabsContent value="pages" className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {seoPages.map((page) => (
              <button
                key={page.page_key}
                type="button"
                onClick={() => setActiveKey(page.page_key)}
                className={`cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                  activeKey === page.page_key
                    ? "border-[#6038F5] bg-[#6038F5] text-white"
                    : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                {PAGE_LABELS[page.page_key]}
              </button>
            ))}
          </div>

          {currentSeo && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleSavePageSeo}
                className="space-y-6 lg:col-span-7"
              >
                <Card>
                  <CardHeader>
                    <CardTitle>{PAGE_LABELS[currentSeo.page_key]} SEO</CardTitle>
                    <CardDescription>
                      Stored in <code className="font-mono">public.seo_metadata</code>.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Label>SEO Title *</Label>
                        <span
                          className={`text-xs ${
                            currentSeo.seo_title.length > 60 ||
                            currentSeo.seo_title.length < 30
                              ? "text-amber-600"
                              : "text-emerald-600"
                          }`}
                        >
                          {currentSeo.seo_title.length} / 60 chars
                        </span>
                      </div>
                      <Input
                        value={currentSeo.seo_title}
                        onChange={(e) =>
                          updateCurrentSeo({ seo_title: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Label>Meta Description *</Label>
                        <span
                          className={`text-xs ${
                            currentSeo.meta_description.length > 165 ||
                            currentSeo.meta_description.length < 70
                              ? "text-amber-600"
                              : "text-emerald-600"
                          }`}
                        >
                          {currentSeo.meta_description.length} / 160 chars
                        </span>
                      </div>
                      <Textarea
                        rows={3}
                        value={currentSeo.meta_description}
                        onChange={(e) =>
                          updateCurrentSeo({ meta_description: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label>Canonical URL (optional override)</Label>
                      <Input
                        type="url"
                        placeholder={`${siteUrl}/`}
                        value={currentSeo.canonical_url ?? ""}
                        onChange={(e) =>
                          updateCurrentSeo({ canonical_url: e.target.value })
                        }
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label>Open Graph Title</Label>
                        <Input
                          value={currentSeo.og_title ?? ""}
                          onChange={(e) =>
                            updateCurrentSeo({ og_title: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Keywords</Label>
                        <Input
                          value={currentSeo.keywords ?? ""}
                          onChange={(e) =>
                            updateCurrentSeo({ keywords: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label>Open Graph Description</Label>
                      <Textarea
                        rows={2}
                        value={currentSeo.og_description ?? ""}
                        onChange={(e) =>
                          updateCurrentSeo({ og_description: e.target.value })
                        }
                      />
                    </div>

                    <ImageUploader
                      bucket="website-media"
                      folder="seo"
                      label="Open Graph Image (1200x630 recommended)"
                      value={currentSeo.og_image_url ?? ""}
                      onUploaded={({ url }) =>
                        updateCurrentSeo({ og_image_url: url })
                      }
                      onClear={() => updateCurrentSeo({ og_image_url: null })}
                    />

                    <div className="flex flex-wrap items-center gap-6 border-t border-gray-100 pt-4">
                      <label className="flex items-center gap-2 text-sm text-gray-700">
                        <Switch
                          checked={currentSeo.robots_index}
                          onCheckedChange={(checked) =>
                            updateCurrentSeo({ robots_index: checked })
                          }
                        />
                        Allow Search Indexing (index)
                      </label>
                      <label className="flex items-center gap-2 text-sm text-gray-700">
                        <Switch
                          checked={currentSeo.robots_follow}
                          onCheckedChange={(checked) =>
                            updateCurrentSeo({ robots_follow: checked })
                          }
                        />
                        Follow Links (follow)
                      </label>
                    </div>

                    <div className="flex justify-end pt-2">
                      <Button type="submit" disabled={savingPage}>
                        {savingPage ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Save className="h-4 w-4" />
                        )}
                        Save Page SEO
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </form>

              {/* Live Previews */}
              <div className="space-y-6 lg:col-span-5">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Search className="h-4 w-4 text-[#6038F5]" />
                      Google Search Preview
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-lg border border-gray-200 bg-white p-4">
                      <p className="truncate text-xs text-gray-500">
                        {previewUrl}
                      </p>
                      <p className="mt-1 line-clamp-2 text-lg font-medium text-[#1a0dab]">
                        {currentSeo.seo_title || "Page Title"}
                      </p>
                      <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-gray-600">
                        {currentSeo.meta_description ||
                          "Meta description preview will appear here."}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Globe className="h-4 w-4 text-[#6038F5]" />
                      Social Sharing Preview
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
                      {previewOgImage ? (
                        <div className="relative aspect-[1.91/1] w-full bg-gray-100">
                          <Image
                            src={previewOgImage}
                            alt="Open Graph preview"
                            fill
                            sizes="400px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="flex aspect-[1.91/1] w-full items-center justify-center bg-gray-100 text-xs text-gray-400">
                          No Open Graph image selected
                        </div>
                      )}
                      <div className="border-t border-gray-100 p-3">
                        <p className="text-[11px] uppercase text-gray-400">
                          {siteUrl.replace(/^https?:\/\//, "")}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-sm font-semibold text-gray-900">
                          {currentSeo.og_title || currentSeo.seo_title}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-gray-500">
                          {currentSeo.og_description ||
                            currentSeo.meta_description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </TabsContent>

        {/* TAB 2: GLOBAL & SOCIAL DEFAULTS */}
        <TabsContent value="global">
          <form onSubmit={handleSaveGlobalSeo}>
            <Card>
              <CardHeader>
                <CardTitle>Studio SEO &amp; Default Social Image</CardTitle>
                <CardDescription>
                  Fallback metadata used for structured data and social sharing across the website.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-1.5">
                  <Label>Business Description (Schema.org / Studio Summary)</Label>
                  <Textarea
                    rows={3}
                    value={businessDescription}
                    onChange={(e) => setBusinessDescription(e.target.value)}
                  />
                </div>

                <ImageUploader
                  bucket="website-media"
                  folder="og"
                  label="Default Social Sharing Image (OG / Twitter)"
                  value={defaultOgImage}
                  onUploaded={({ url }) => setDefaultOgImage(url)}
                  onClear={() => setDefaultOgImage("")}
                />

                <div className="flex justify-end">
                  <Button type="submit" disabled={savingGlobal}>
                    {savingGlobal ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    Save Global SEO Defaults
                  </Button>
                </div>
              </CardContent>
            </Card>
          </form>
        </TabsContent>

        {/* TAB 3: IMAGE ALT TEXT AUDIT */}
        <TabsContent value="alt-text">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-[#6038F5]" />
                Portfolio Image Alt Text Manager
              </CardTitle>
              <CardDescription>
                Ensure every gallery photograph has unique, descriptive alt text for Google Images and accessibility.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {images.length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {images.map((img) => (
                    <div
                      key={img.id}
                      className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center"
                    >
                      <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
                        <Image
                          src={img.image_url}
                          alt={img.alt_text || img.title}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 space-y-1.5">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-gray-900">
                            {img.title}
                          </p>
                          <Badge variant="outline">{img.category}</Badge>
                        </div>
                        <Input
                          value={img.alt_text}
                          onChange={(e) =>
                            setImages((prev) =>
                              prev.map((item) =>
                                item.id === img.id
                                  ? { ...item, alt_text: e.target.value }
                                  : item
                              )
                            )
                          }
                          placeholder="Describe the wedding moment and location..."
                        />
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        disabled={savingImageId === img.id}
                        onClick={() => handleSaveImageAlt(img)}
                      >
                        {savingImageId === img.id ? "Saving..." : "Save Alt"}
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-10 text-center text-sm text-gray-500">
                  No gallery photographs uploaded yet.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 4: LOCAL SEO BLOG (REQUIRES ADMIN APPROVAL) */}
        <TabsContent value="blog" className="space-y-6">
          {!blogTableReady && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              Run <code className="font-mono">supabase/migrations/014_create_seo_and_blog.sql</code> in Supabase SQL Editor to enable persistent SEO metadata and blog publishing.
            </div>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#6038F5]" />
                Create Blog Draft (Requires Admin Approval to Publish)
              </CardTitle>
              <CardDescription>
                New articles are always saved as drafts first and never published automatically.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_BLOG_TOPICS.map((topic) => (
                  <button
                    key={topic.slug}
                    type="button"
                    onClick={() => {
                      setNewTitle(topic.title);
                      setNewSlug(topic.slug);
                      setNewCategory(topic.category);
                      setNewExcerpt(topic.excerpt);
                      setNewContent(topic.content);
                      setNewSeoTitle(`${topic.title} | Mahesh Tone Photography`);
                      setNewSeoDesc(topic.excerpt);
                    }}
                    className="cursor-pointer rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs text-gray-700 hover:border-[#6038F5] hover:text-[#6038F5]"
                  >
                    + Load Topic: {topic.title}
                  </button>
                ))}
              </div>

              <form onSubmit={handleCreatePost} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Title *</Label>
                    <Input
                      value={newTitle}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewTitle(val);
                        if (!newSlug) {
                          setNewSlug(
                            val
                              .toLowerCase()
                              .replace(/[^a-z0-9]+/g, "-")
                              .replace(/^-|-$/g, "")
                          );
                        }
                      }}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>URL Slug *</Label>
                    <Input
                      value={newSlug}
                      onChange={(e) => setNewSlug(e.target.value)}
                      placeholder="how-to-choose-a-wedding-photographer-in-satara"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Category</Label>
                    <Input
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Excerpt</Label>
                    <Input
                      value={newExcerpt}
                      onChange={(e) => setNewExcerpt(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>Article Content *</Label>
                  <Textarea
                    rows={5}
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Article SEO Title</Label>
                    <Input
                      value={newSeoTitle}
                      onChange={(e) => setNewSeoTitle(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Article Meta Description</Label>
                    <Input
                      value={newSeoDesc}
                      onChange={(e) => setNewSeoDesc(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={creatingPost}>
                    {creatingPost ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                    Save as Draft
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Articles ({posts.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {posts.length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {posts.map((post) => (
                    <div
                      key={post.id}
                      className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold text-gray-900">
                            {post.title}
                          </h3>
                          <Badge
                            variant={
                              post.is_published ? "success" : "secondary"
                            }
                          >
                            {post.is_published ? "Published" : "Draft"}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                          /blog/{post.slug}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleTogglePostPublish(post)}
                        >
                          {post.is_published ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                          {post.is_published ? "Unpublish" : "Approve & Publish"}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeletePost(post.id)}
                          className="text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-8 text-center text-sm text-gray-500">
                  No blog articles created yet.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
