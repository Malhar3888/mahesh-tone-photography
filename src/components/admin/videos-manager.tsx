"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Film,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  createVideoAction,
  deleteVideoAction,
  reorderVideosAction,
  updateVideoAction,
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
  extractYouTubeVideoId,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
} from "@/lib/youtube";
import type { GalleryVideo } from "@/types/database";

interface VideosManagerProps {
  initialVideos: GalleryVideo[];
}

export function VideosManager({ initialVideos }: VideosManagerProps) {
  const [videos, setVideos] = useState<GalleryVideo[]>(initialVideos);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [editing, setEditing] = useState<GalleryVideo | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [orderDirty, setOrderDirty] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);

  const previewVideoId = useMemo(
    () => extractYouTubeVideoId(youtubeUrl),
    [youtubeUrl]
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewVideoId) {
      toast.error("Please enter a valid YouTube URL.");
      return;
    }

    setSubmitting(true);
    const nextOrder =
      videos.reduce((max, v) => Math.max(max, v.display_order), 0) + 1;

    const res = await createVideoAction({
      title,
      description,
      youtube_url: youtubeUrl,
      thumbnail_url: thumbnailUrl,
      display_order: nextOrder,
      is_published: isPublished,
    });
    setSubmitting(false);

    if (!res.success || !res.data) {
      toast.error(res.error || "Failed to add YouTube video.");
      return;
    }

    setVideos((prev) => [...prev, res.data!]);
    setYoutubeUrl("");
    setTitle("");
    setDescription("");
    setThumbnailUrl("");
    setIsPublished(true);
    toast.success("YouTube video added.");
  };

  const handleTogglePublish = async (video: GalleryVideo) => {
    const res = await updateVideoAction({
      id: video.id,
      title: video.title,
      description: video.description || "",
      youtube_url: video.youtube_url,
      thumbnail_url: video.thumbnail_url || "",
      display_order: video.display_order,
      is_published: !video.is_published,
    });

    if (!res.success || !res.data) {
      toast.error(res.error || "Failed to update video.");
      return;
    }

    setVideos((prev) =>
      prev.map((item) => (item.id === video.id ? res.data! : item))
    );
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    setSavingEdit(true);
    const res = await updateVideoAction({
      id: editing.id,
      title: editing.title,
      description: editing.description || "",
      youtube_url: editing.youtube_url,
      thumbnail_url: editing.thumbnail_url || "",
      display_order: editing.display_order,
      is_published: editing.is_published,
    });
    setSavingEdit(false);

    if (!res.success || !res.data) {
      toast.error(res.error || "Failed to update video.");
      return;
    }

    setVideos((prev) =>
      prev.map((item) => (item.id === editing.id ? res.data! : item))
    );
    setEditing(null);
    toast.success("Video updated.");
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Remove this video from the portfolio?")) return;

    const res = await deleteVideoAction(id);
    if (!res.success) {
      toast.error(res.error || "Failed to delete video.");
      return;
    }

    setVideos((prev) => prev.filter((item) => item.id !== id));
    toast.success("Video deleted.");
  };

  const moveVideo = (id: string, direction: -1 | 1) => {
    const idx = videos.findIndex((v) => v.id === id);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= videos.length) return;

    const updated = [...videos];
    const [moved] = updated.splice(idx, 1);
    updated.splice(targetIdx, 0, moved);

    setVideos(
      updated.map((item, index) => ({ ...item, display_order: index + 1 }))
    );
    setOrderDirty(true);
  };

  const handleSaveOrder = async () => {
    setSavingOrder(true);
    const res = await reorderVideosAction({
      items: videos.map((v, i) => ({ id: v.id, display_order: i + 1 })),
    });
    setSavingOrder(false);

    if (!res.success) {
      toast.error(res.error || "Failed to save video order.");
      return;
    }
    setOrderDirty(false);
    toast.success("Video order saved.");
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Video Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Add and manage YouTube wedding films and highlight reels.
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

      {/* Add YouTube Video */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-[#6038F5]" />
            Add YouTube Video
          </CardTitle>
          <CardDescription>
            Paste any YouTube watch, share, or shorts URL to preview automatically.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleAdd}
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            <div className="space-y-4 lg:col-span-7">
              <div className="space-y-1.5">
                <Label htmlFor="youtube_url">YouTube URL *</Label>
                <Input
                  id="youtube_url"
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  required
                />
                {youtubeUrl && !previewVideoId && (
                  <p className="text-xs text-red-600">
                    Enter a valid YouTube video URL.
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="video_title">Video Title *</Label>
                <Input
                  id="video_title"
                  placeholder="e.g., Traditional Marathi Wedding Highlight"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="video_desc">Description</Label>
                <Textarea
                  id="video_desc"
                  placeholder="Optional short note about the celebration..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="thumb_url">
                  Custom Thumbnail URL (optional)
                </Label>
                <Input
                  id="thumb_url"
                  type="url"
                  placeholder="Leave blank to use automatic YouTube thumbnail"
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <Switch
                    checked={isPublished}
                    onCheckedChange={setIsPublished}
                  />
                  Publish immediately
                </label>

                <Button type="submit" disabled={submitting || !previewVideoId}>
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Add Video"
                  )}
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <Label className="mb-2 block">Automatic Preview</Label>
              {previewVideoId ? (
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-black">
                  <div className="aspect-video w-full">
                    <iframe
                      src={getYouTubeEmbedUrl(previewVideoId).replace(
                        "&autoplay=1",
                        ""
                      )}
                      title="YouTube video preview"
                      className="h-full w-full border-0"
                      allowFullScreen
                    />
                  </div>
                </div>
              ) : (
                <div className="flex aspect-video w-full flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50 text-center">
                  <Film className="h-8 w-8 text-gray-400" />
                  <p className="mt-2 text-xs text-gray-500">
                    Paste a valid YouTube URL to see a live preview
                  </p>
                </div>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Existing Videos */}
      <Card>
        <CardHeader>
          <CardTitle>Portfolio Videos ({videos.length})</CardTitle>
          <CardDescription>
            Published videos appear under &ldquo;Selected Films&rdquo; in the Our Work section.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {videos.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {videos.map((video) => {
                const thumb =
                  video.thumbnail_url ||
                  getYouTubeThumbnailUrl(video.youtube_video_id);

                return (
                  <div
                    key={video.id}
                    className="overflow-hidden rounded-xl border border-gray-200 bg-white"
                  >
                    <div className="relative aspect-video w-full bg-gray-900">
                      <Image
                        src={thumb}
                        alt={video.title}
                        fill
                        sizes="400px"
                        className="object-cover"
                      />
                      <div className="absolute left-3 top-3">
                        <Badge
                          variant={
                            video.is_published ? "success" : "secondary"
                          }
                        >
                          {video.is_published ? "Published" : "Draft"}
                        </Badge>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="truncate text-sm font-semibold text-gray-900">
                        {video.title}
                      </h3>
                      {video.description ? (
                        <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                          {video.description}
                        </p>
                      ) : null}

                      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveVideo(video.id, -1)}
                            className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100"
                            title="Move earlier"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveVideo(video.id, 1)}
                            className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100"
                            title="Move later"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(video)}
                            className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100"
                            title={
                              video.is_published ? "Unpublish" : "Publish"
                            }
                          >
                            {video.is_published ? (
                              <Eye className="h-3.5 w-3.5" />
                            ) : (
                              <EyeOff className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditing(video)}
                            className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100"
                            title="Edit"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(video.id)}
                            className="rounded-md p-1.5 text-red-500 hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-gray-500">
              No YouTube videos added yet.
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
            <DialogTitle>Edit Video</DialogTitle>
            <DialogDescription>
              Update video link, title, or visibility.
            </DialogDescription>
          </DialogHeader>
          {editing && (
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-1.5">
                <Label>YouTube URL</Label>
                <Input
                  type="url"
                  value={editing.youtube_url}
                  onChange={(e) => {
                    const nextUrl = e.target.value;
                    const nextId = extractYouTubeVideoId(nextUrl);
                    const wasAutoThumb =
                      !editing.thumbnail_url ||
                      editing.thumbnail_url.startsWith("https://i.ytimg.com/vi/");
                    setEditing({
                      ...editing,
                      youtube_url: nextUrl,
                      thumbnail_url:
                        wasAutoThumb && nextId
                          ? getYouTubeThumbnailUrl(nextId)
                          : editing.thumbnail_url,
                    });
                  }}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label>Thumbnail URL (optional)</Label>
                <Input
                  type="url"
                  placeholder="Leave blank to use automatic YouTube thumbnail"
                  value={editing.thumbnail_url ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, thumbnail_url: e.target.value })
                  }
                />
              </div>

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
                <Label>Description</Label>
                <Textarea
                  value={editing.description ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                />
              </div>

              <label className="flex items-center gap-2 text-sm">
                <Switch
                  checked={editing.is_published}
                  onCheckedChange={(checked) =>
                    setEditing({ ...editing, is_published: checked })
                  }
                />
                Published
              </label>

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
