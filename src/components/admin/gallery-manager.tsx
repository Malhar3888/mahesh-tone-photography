"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { PaginationControls } from "@/components/shared/pagination-controls";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Search,
  Star,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { uploadStudioImage } from "@/lib/client-upload";
import {
  createGalleryImageAction,
  deleteGalleryImageAction,
  reorderGalleryImagesAction,
  updateGalleryImageAction,
} from "@/actions/gallery.actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  GALLERY_CATEGORIES,
  type GalleryCategory,
  type GalleryImage,
} from "@/types/database";

interface QueuedFile {
  id: string;
  file: File;
  previewUrl: string;
  title: string;
  description: string;
  alt_text: string;
  category: GalleryCategory;
  is_featured: boolean;
  is_published: boolean;
}

interface GalleryManagerProps {
  initialImages: GalleryImage[];
}

export function GalleryManager({ initialImages }: GalleryManagerProps) {
  const router = useRouter();
  const [images, setImages] = useState<GalleryImage[]>(initialImages);
  const [queue, setQueue] = useState<QueuedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState<
    "All" | GalleryCategory
  >("All");
  const [filterPublished, setFilterPublished] = useState<
    "all" | "published" | "draft"
  >("all");
  const [orderDirty, setOrderDirty] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const [editing, setEditing] = useState<GalleryImage | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const addFilesToQueue = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const newItems: QueuedFile[] = [];
    for (const file of Array.from(fileList)) {
      const cleanTitle = file.name
        .replace(/\.[^.]+$/, "")
        .replace(/[-_]+/g, " ")
        .trim();
      newItems.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        title: cleanTitle || "Portfolio Photograph",
        description: "",
        alt_text: cleanTitle
          ? `${cleanTitle} - Mahesh Tone Photography`
          : "Wedding photograph by Mahesh Tone Photography",
        category: "Weddings",
        is_featured: false,
        is_published: true,
      });
    }

    setQueue((prev) => [...prev, ...newItems]);
  };

  const removeQueuedFile = (id: string) => {
    setQueue((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleUploadAll = async () => {
    if (queue.length === 0) return;

    setUploading(true);
    let successCount = 0;
    const nextImages = [...images];
    const remainingQueue: QueuedFile[] = [];
    let nextOrder =
      images.reduce((max, item) => Math.max(max, item.display_order), 0) + 1;

    for (const item of queue) {
      try {
        const uploaded = await uploadStudioImage(
          item.file,
          "gallery",
          item.category
        );

        const saved = await createGalleryImageAction({
          title: item.title,
          description: item.description,
          category: item.category,
          alt_text: item.alt_text,
          is_featured: item.is_featured,
          is_published: item.is_published,
          display_order: nextOrder++,
          image_url: uploaded.url,
          storage_path: uploaded.storagePath,
        });

        if (!saved.success || !saved.data) {
          remainingQueue.push(item);
          toast.error(`${item.title}: ${saved.error || "Save failed"}`);
          continue;
        }

        nextImages.push(saved.data);
        URL.revokeObjectURL(item.previewUrl);
        successCount += 1;
      } catch (err) {
        remainingQueue.push(item);
        const message =
          err instanceof Error && err.message
            ? err.message
            : "Unexpected upload error.";
        toast.error(`${item.title}: ${message}`);
      }
    }

    setImages(nextImages);
    setQueue(remainingQueue);
    setUploading(false);

    if (successCount > 0) {
      toast.success(`Uploaded ${successCount} photograph(s) to gallery.`);
    }
  };

  const filteredImages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return images.filter((img) => {
      if (filterCategory !== "All" && img.category !== filterCategory) {
        return false;
      }
      if (filterPublished === "published" && !img.is_published) return false;
      if (filterPublished === "draft" && img.is_published) return false;
      if (q) {
        const match =
          img.title.toLowerCase().includes(q) ||
          (img.description ?? "").toLowerCase().includes(q) ||
          img.category.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [images, search, filterCategory, filterPublished]);

  const totalPages = Math.max(1, Math.ceil(filteredImages.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedImages = useMemo(
    () =>
      filteredImages.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
      ),
    [filteredImages, safePage]
  );

  const moveImage = (id: string, direction: -1 | 1) => {
    const idx = images.findIndex((i) => i.id === id);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= images.length) return;

    const updated = [...images];
    const [moved] = updated.splice(idx, 1);
    updated.splice(targetIdx, 0, moved);

    setImages(
      updated.map((item, index) => ({ ...item, display_order: index + 1 }))
    );
    setOrderDirty(true);
  };

  const handleSaveOrder = async () => {
    setSavingOrder(true);
    const res = await reorderGalleryImagesAction({
      items: images.map((img, index) => ({
        id: img.id,
        display_order: index + 1,
      })),
    });
    setSavingOrder(false);

    if (!res.success) {
      toast.error(res.error || "Failed to save display order.");
      return;
    }

    setOrderDirty(false);
    toast.success("Gallery order saved.");
  };

  const handleTogglePublish = async (img: GalleryImage) => {
    const res = await updateGalleryImageAction({
      id: img.id,
      title: img.title,
      description: img.description || "",
      category: img.category,
      alt_text: img.alt_text,
      display_order: img.display_order,
      is_featured: img.is_featured,
      is_published: !img.is_published,
    });

    if (!res.success || !res.data) {
      toast.error(res.error || "Failed to update status.");
      return;
    }

    setImages((prev) =>
      prev.map((item) => (item.id === img.id ? res.data! : item))
    );
    toast.success(
      res.data.is_published ? "Photograph published." : "Photograph unpublished."
    );
  };

  const handleToggleFeatured = async (img: GalleryImage) => {
    const res = await updateGalleryImageAction({
      id: img.id,
      title: img.title,
      description: img.description || "",
      category: img.category,
      alt_text: img.alt_text,
      display_order: img.display_order,
      is_featured: !img.is_featured,
      is_published: img.is_published,
    });

    if (!res.success || !res.data) {
      toast.error(res.error || "Failed to update featured flag.");
      return;
    }

    setImages((prev) =>
      prev.map((item) => (item.id === img.id ? res.data! : item))
    );
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    setSavingEdit(true);
    const res = await updateGalleryImageAction({
      id: editing.id,
      title: editing.title,
      description: editing.description || "",
      category: editing.category,
      alt_text: editing.alt_text,
      display_order: editing.display_order,
      is_featured: editing.is_featured,
      is_published: editing.is_published,
    });
    setSavingEdit(false);

    if (!res.success || !res.data) {
      toast.error(res.error || "Failed to update photograph.");
      return;
    }

    setImages((prev) =>
      prev.map((item) => (item.id === editing.id ? res.data! : item))
    );
    setEditing(null);
    toast.success("Photograph updated.");
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this photograph permanently?")) return;

    const res = await deleteGalleryImageAction(id);
    if (!res.success) {
      toast.error(res.error || "Failed to delete photograph.");
      return;
    }

    setImages((prev) => prev.filter((item) => item.id !== id));
    router.refresh();
    toast.success("Photograph deleted.");
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Gallery Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Upload, organize, feature, and publish portfolio photographs.
          </p>
        </div>

        {orderDirty && (
          <Button onClick={handleSaveOrder} disabled={savingOrder}>
            {savingOrder ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : null}
            Save Display Order
          </Button>
        )}
      </div>

      {/* Drag and Drop Upload Card */}
      <Card>
        <CardHeader>
          <CardTitle>Upload Photographs</CardTitle>
          <CardDescription>
            Drag and drop one or multiple images (JPG, PNG, WebP, AVIF up to 10 MB each).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              addFilesToQueue(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center transition-colors ${
              isDragging
                ? "border-[#6038F5] bg-[#6038F5]/5"
                : "border-gray-200 bg-gray-50/50 hover:border-[#6038F5]/50"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              onChange={(e) => addFilesToQueue(e.target.files)}
            />
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#6038F5]/10 text-[#6038F5]">
              <UploadCloud className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-medium text-gray-900">
              Click to browse or drag &amp; drop photographs here
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Supports multiple image uploads into Supabase Storage
            </p>
          </div>

          {queue.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-900">
                  Ready to Upload ({queue.length})
                </h3>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      queue.forEach((q) => URL.revokeObjectURL(q.previewUrl));
                      setQueue([]);
                    }}
                    disabled={uploading}
                  >
                    Clear Queue
                  </Button>
                  <Button
                    type="button"
                    onClick={handleUploadAll}
                    disabled={uploading}
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      `Upload ${queue.length} Photograph(s)`
                    )}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {queue.map((item) => (
                  <div
                    key={item.id}
                    className="relative flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row"
                  >
                    <button
                      type="button"
                      onClick={() => removeQueuedFile(item.id)}
                      aria-label="Remove from queue"
                      className="absolute right-3 top-3 rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                    >
                      <X className="h-4 w-4" />
                    </button>

                    <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-lg bg-gray-100 sm:w-32">
                      <Image
                        src={item.previewUrl}
                        alt={item.title}
                        fill
                        className="object-cover"
                      />
                    </div>

                    <div className="flex-1 space-y-2.5 pr-5">
                      <div>
                        <Label className="text-xs">Title</Label>
                        <Input
                          value={item.title}
                          onChange={(e) =>
                            setQueue((prev) =>
                              prev.map((q) =>
                                q.id === item.id
                                  ? { ...q, title: e.target.value }
                                  : q
                              )
                            )
                          }
                          className="mt-1 h-8 text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label className="text-xs">Category</Label>
                          <select
                            value={item.category}
                            onChange={(e) =>
                              setQueue((prev) =>
                                prev.map((q) =>
                                  q.id === item.id
                                    ? {
                                        ...q,
                                        category: e.target
                                          .value as GalleryCategory,
                                      }
                                    : q
                                )
                              )
                            }
                            className="mt-1 h-8 w-full rounded-lg border border-gray-200 bg-white px-2 text-xs"
                          >
                            {GALLERY_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <Label className="text-xs">Alt Text</Label>
                          <Input
                            value={item.alt_text}
                            onChange={(e) =>
                              setQueue((prev) =>
                                prev.map((q) =>
                                  q.id === item.id
                                    ? { ...q, alt_text: e.target.value }
                                    : q
                                )
                              )
                            }
                            className="mt-1 h-8 text-xs"
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-5 pt-1 text-xs">
                        <label className="flex items-center gap-2">
                          <Switch
                            checked={item.is_published}
                            onCheckedChange={(checked) =>
                              setQueue((prev) =>
                                prev.map((q) =>
                                  q.id === item.id
                                    ? { ...q, is_published: checked }
                                    : q
                                )
                              )
                            }
                          />
                          Publish
                        </label>
                        <label className="flex items-center gap-2">
                          <Switch
                            checked={item.is_featured}
                            onCheckedChange={(checked) =>
                              setQueue((prev) =>
                                prev.map((q) =>
                                  q.id === item.id
                                    ? { ...q, is_featured: checked }
                                    : q
                                )
                              )
                            }
                          />
                          Featured
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Search & Filter */}
      <Card>
        <CardHeader>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <CardTitle>Portfolio Photographs ({images.length})</CardTitle>
              <CardDescription>
                Only published photographs appear on the public website.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search title..."
                  className="h-9 w-48 pl-9 text-xs"
                />
              </div>
              <select
                value={filterCategory}
                onChange={(e) =>
                  setFilterCategory(e.target.value as "All" | GalleryCategory)
                }
                className="h-9 rounded-lg border border-gray-200 bg-white px-3 text-xs text-gray-700"
              >
                <option value="All">All Categories</option>
                {GALLERY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <select
                value={filterPublished}
                onChange={(e) =>
                  setFilterPublished(
                    e.target.value as "all" | "published" | "draft"
                  )
                }
                className="h-9 rounded-lg border border-gray-200 bg-white px-3 text-xs text-gray-700"
              >
                <option value="all">All Status</option>
                <option value="published">Published</option>
                <option value="draft">Unpublished</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {paginatedImages.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {paginatedImages.map((img) => (
                <div
                  key={img.id}
                  className="overflow-hidden rounded-xl border border-gray-200 bg-white"
                >
                  <div className="relative aspect-[4/3] w-full bg-gray-100">
                    <Image
                      src={img.image_url}
                      alt={img.alt_text || img.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 300px"
                      className="object-cover"
                    />
                    <div className="absolute left-2.5 top-2.5 flex gap-1.5">
                      <Badge
                        variant={img.is_published ? "success" : "secondary"}
                      >
                        {img.is_published ? "Published" : "Draft"}
                      </Badge>
                      {img.is_featured && (
                        <Badge variant="default">Featured</Badge>
                      )}
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[#6038F5]">
                      {img.category}
                    </p>
                    <h3 className="mt-1 truncate text-sm font-semibold text-gray-900">
                      {img.title}
                    </h3>
                    {img.description ? (
                      <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                        {img.description}
                      </p>
                    ) : null}

                    <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveImage(img.id, -1)}
                          title="Move earlier"
                          className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImage(img.id, 1)}
                          title="Move later"
                          className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(img)}
                          title="Toggle featured"
                          className={`rounded-md p-1.5 hover:bg-gray-100 ${
                            img.is_featured
                              ? "text-amber-500"
                              : "text-gray-400"
                          }`}
                        >
                          <Star className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(img)}
                          title={
                            img.is_published ? "Unpublish" : "Publish"
                          }
                          className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100"
                        >
                          {img.is_published ? (
                            <Eye className="h-3.5 w-3.5" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditing(img)}
                          title="Edit"
                          className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(img.id)}
                          title="Delete"
                          className="rounded-md p-1.5 text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              </div>
              <PaginationControls
                currentPage={safePage}
                totalPages={totalPages}
                totalItems={filteredImages.length}
                pageSize={pageSize}
                onPageChange={setPage}
              />
            </>
          ) : (
            <p className="py-12 text-center text-sm text-gray-500">
              No gallery photographs match your filters.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Edit Modal */}
      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Photograph Details</DialogTitle>
            <DialogDescription>
              Update metadata, category, or publishing status.
            </DialogDescription>
          </DialogHeader>
          {editing && (
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Title</Label>
                <Input
                  value={editing.title}
                  onChange={(e) =>
                    setEditing({ ...editing, title: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label>Category</Label>
                <select
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      category: e.target.value as GalleryCategory,
                    })
                  }
                  className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm"
                >
                  {GALLERY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label>Alt Text (SEO &amp; Accessibility)</Label>
                <Input
                  value={editing.alt_text}
                  onChange={(e) =>
                    setEditing({ ...editing, alt_text: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label>Description</Label>
                <Textarea
                  value={editing.description ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                />
              </div>

              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-sm">
                  <Switch
                    checked={editing.is_published}
                    onCheckedChange={(checked) =>
                      setEditing({ ...editing, is_published: checked })
                    }
                  />
                  Published
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <Switch
                    checked={editing.is_featured}
                    onCheckedChange={(checked) =>
                      setEditing({ ...editing, is_featured: checked })
                    }
                  />
                  Featured
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditing(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={savingEdit}>
                  {savingEdit ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
