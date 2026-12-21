"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  createServiceAction,
  deleteServiceAction,
  reorderServicesAction,
  updateServiceAction,
} from "@/actions/content.actions";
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
import type { ServiceItem } from "@/types/database";

interface ServicesManagerProps {
  initialServices: ServiceItem[];
}

export function ServicesManager({ initialServices }: ServicesManagerProps) {
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newStoragePath, setNewStoragePath] = useState("");
  const [newPublished, setNewPublished] = useState(true);
  const [creating, setCreating] = useState(false);

  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [orderDirty, setOrderDirty] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    const nextOrder =
      services.reduce((max, s) => Math.max(max, s.display_order), 0) + 1;

    const res = await createServiceAction({
      title: newTitle,
      description: newDesc,
      image_url: newImageUrl,
      storage_path: newStoragePath,
      display_order: nextOrder,
      is_published: newPublished,
    });
    setCreating(false);

    if (!res.success || !res.data) {
      toast.error(res.error || "Failed to add service.");
      return;
    }

    setServices((prev) => [...prev, res.data!]);
    setCreateOpen(false);
    setNewTitle("");
    setNewDesc("");
    setNewImageUrl("");
    setNewStoragePath("");
    setNewPublished(true);
    toast.success("Service added.");
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    setSavingEdit(true);
    const res = await updateServiceAction({
      id: editing.id,
      title: editing.title,
      description: editing.description,
      image_url: editing.image_url ?? "",
      storage_path: editing.storage_path ?? "",
      display_order: editing.display_order,
      is_published: editing.is_published,
    });
    setSavingEdit(false);

    if (!res.success || !res.data) {
      toast.error(res.error || "Failed to update service.");
      return;
    }

    setServices((prev) =>
      prev.map((item) => (item.id === editing.id ? res.data! : item))
    );
    setEditing(null);
    toast.success("Service updated.");
  };

  const handleTogglePublish = async (service: ServiceItem) => {
    const res = await updateServiceAction({
      id: service.id,
      title: service.title,
      description: service.description,
      image_url: service.image_url ?? "",
      storage_path: service.storage_path ?? "",
      display_order: service.display_order,
      is_published: !service.is_published,
    });

    if (!res.success || !res.data) {
      toast.error(res.error || "Failed to update service.");
      return;
    }

    setServices((prev) =>
      prev.map((item) => (item.id === service.id ? res.data! : item))
    );
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this service?")) return;

    const res = await deleteServiceAction(id);
    if (!res.success) {
      toast.error(res.error || "Failed to delete service.");
      return;
    }

    setServices((prev) => prev.filter((item) => item.id !== id));
    toast.success("Service deleted.");
  };

  const moveService = (id: string, direction: -1 | 1) => {
    const idx = services.findIndex((s) => s.id === id);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= services.length) return;

    const updated = [...services];
    const [moved] = updated.splice(idx, 1);
    updated.splice(targetIdx, 0, moved);
    setServices(
      updated.map((item, i) => ({ ...item, display_order: i + 1 }))
    );
    setOrderDirty(true);
  };

  const handleSaveOrder = async () => {
    setSavingOrder(true);
    const res = await reorderServicesAction({
      items: services.map((s, i) => ({ id: s.id, display_order: i + 1 })),
    });
    setSavingOrder(false);

    if (!res.success) {
      toast.error(res.error || "Failed to save service order.");
      return;
    }

    setOrderDirty(false);
    toast.success("Service order saved.");
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Services Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage studio offerings, photography, descriptions, and display order.
          </p>
        </div>
        <div className="flex gap-2.5">
          {orderDirty && (
            <Button
              variant="outline"
              onClick={handleSaveOrder}
              disabled={savingOrder}
            >
              {savingOrder ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              Save Order
            </Button>
          )}
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Service
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {services.map((service) => (
          <Card key={service.id} className="overflow-hidden">
            {service.image_url ? (
              <div className="relative h-48 w-full border-b border-gray-200 bg-gray-100">
                <Image
                  src={service.image_url}
                  alt={service.title}
                  fill
                  sizes="500px"
                  className="object-cover"
                />
              </div>
            ) : null}
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle className="text-lg">{service.title}</CardTitle>
                  <Badge
                    variant={service.is_published ? "success" : "secondary"}
                  >
                    {service.is_published ? "Published" : "Draft"}
                  </Badge>
                </div>
                <CardDescription className="mt-1.5">
                  {service.description}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="flex items-center justify-between border-t border-gray-100 pt-4">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveService(service.id, -1)}
                  className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100"
                  title="Move up"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveService(service.id, 1)}
                  className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100"
                  title="Move down"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handleTogglePublish(service)}
                >
                  {service.is_published ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                  {service.is_published ? "Unpublish" : "Publish"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setEditing(service)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-label={`Delete ${service.title}`}
                  onClick={() => handleDelete(service.id)}
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add Service Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Service</DialogTitle>
            <DialogDescription>
              Create a new photography or videography service card.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Title</Label>
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                required
              />
            </div>

            <ImageUploader
              bucket="services"
              folder="cards"
              label="Service Image (optional)"
              value={newImageUrl}
              onUploaded={({ url, storagePath }) => {
                setNewImageUrl(url);
                setNewStoragePath(storagePath);
              }}
              onClear={() => {
                setNewImageUrl("");
                setNewStoragePath("");
              }}
            />

            <label className="flex items-center gap-2 text-sm">
              <Switch
                checked={newPublished}
                onCheckedChange={setNewPublished}
              />
              Publish on website
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={creating}>
                {creating ? "Creating..." : "Create Service"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Service Modal */}
      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Service</DialogTitle>
            <DialogDescription>
              Update service title, description, or cover image.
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
                <Label>Description</Label>
                <Textarea
                  value={editing.description}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  required
                />
              </div>

              <ImageUploader
                bucket="services"
                folder="cards"
                label="Service Image (optional)"
                value={editing.image_url ?? ""}
                onUploaded={({ url, storagePath }) =>
                  setEditing({
                    ...editing,
                    image_url: url,
                    storage_path: storagePath,
                  })
                }
                onClear={() =>
                  setEditing({
                    ...editing,
                    image_url: null,
                    storage_path: null,
                  })
                }
              />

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
