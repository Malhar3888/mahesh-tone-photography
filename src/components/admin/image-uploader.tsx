"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Loader2, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";
import { uploadStudioImage } from "@/lib/client-upload";
import type { StudioBucket } from "@/lib/upload-validation";
import { Button } from "@/components/ui/button";

interface ImageUploaderProps {
  bucket: StudioBucket;
  folder: string;
  value: string;
  onUploaded: (result: { url: string; storagePath: string }) => void;
  onClear?: () => void;
  label?: string;
  helperText?: string;
}

export function ImageUploader({
  bucket,
  folder,
  value,
  onUploaded,
  onClear,
  label = "Image",
  helperText = "JPG, PNG, WebP, or AVIF",
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;

    setUploading(true);
    try {
      const uploaded = await uploadStudioImage(file, bucket, folder);
      onUploaded({ url: uploaded.url, storagePath: uploaded.storagePath });
      toast.success("Image uploaded successfully.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Upload failed. Please try again."
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        {value && onClear ? (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex cursor-pointer items-center gap-1 text-xs text-red-600 hover:text-red-700"
          >
            <X className="h-3.5 w-3.5" />
            Remove
          </button>
        ) : null}
      </div>

      {value ? (
        <div className="relative h-44 w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
          <Image
            src={value}
            alt={label}
            fill
            sizes="(max-width: 768px) 100vw, 400px"
            className="object-cover"
          />
        </div>
      ) : null}

      <div className="flex items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={(e) => handleFileChange(e.target.files?.[0])}
        />
        <Button
          type="button"
          variant="outline"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <UploadCloud className="h-4 w-4" />
          )}
          {uploading ? "Uploading..." : value ? "Replace Image" : "Upload Image"}
        </Button>
        <span className="text-xs text-gray-500">{helperText}</span>
      </div>
    </div>
  );
}
