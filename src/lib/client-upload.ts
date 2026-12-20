import { createClient } from "@/lib/supabase/client";
import {
  detectImageTypeFromBytes,
  getBucketMaxBytes,
  type StudioBucket,
} from "@/lib/upload-validation";

const SERVER_PROXY_LIMIT_BYTES = 4 * 1024 * 1024;

export interface UploadedImageResult {
  url: string;
  storagePath: string;
}

/**
 * Uploads an admin image either through /api/admin/upload (<= 4 MB) or via
 * a server-authorized Supabase signed upload URL (> 4 MB) to stay safely
 * below Vercel's 4.5 MB serverless request payload limit.
 */
export async function uploadStudioImage(
  file: File,
  bucket: StudioBucket,
  folder: string
): Promise<UploadedImageResult> {
  const maxBytes = getBucketMaxBytes(bucket);
  if (file.size <= 0 || file.size > maxBytes) {
    throw new Error(
      `File size must be between 1 byte and ${Math.round(
        maxBytes / (1024 * 1024)
      )} MB.`
    );
  }

  if (file.size <= SERVER_PROXY_LIMIT_BYTES) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("bucket", bucket);
    formData.append("folder", folder);

    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: formData,
    });
    const payload = (await res.json()) as {
      url?: string;
      storagePath?: string;
      error?: string;
    };

    if (!res.ok || !payload.url || !payload.storagePath) {
      throw new Error(payload.error || "Upload failed.");
    }

    return { url: payload.url, storagePath: payload.storagePath };
  }

  // Validate magic bytes client-side before requesting a signed upload URL
  const headerSlice = new Uint8Array(await file.slice(0, 512).arrayBuffer());
  const detected = detectImageTypeFromBytes(headerSlice, bucket === "branding");
  if (!detected) {
    throw new Error(
      "Unsupported or invalid image file. Allowed formats: JPG, PNG, WebP, AVIF."
    );
  }

  const signRes = await fetch("/api/admin/upload/signed", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      bucket,
      folder,
      fileName: file.name,
      fileSize: file.size,
      extension: detected.extension,
      mime: detected.mime,
    }),
  });

  const signed = (await signRes.json()) as {
    token?: string;
    storagePath?: string;
    url?: string;
    error?: string;
  };

  if (!signRes.ok || !signed.token || !signed.storagePath || !signed.url) {
    throw new Error(signed.error || "Could not prepare upload.");
  }

  const supabase = createClient();
  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .uploadToSignedUrl(signed.storagePath, signed.token, file, {
      contentType: detected.mime,
      cacheControl: "31536000",
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  return { url: signed.url, storagePath: signed.storagePath };
}
