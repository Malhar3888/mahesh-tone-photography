import { createClient } from "@/lib/supabase/client";
import {
  detectImageTypeFromBytes,
  getBucketMaxBytes,
  type StudioBucket,
} from "@/lib/upload-validation";

const SERVER_PROXY_LIMIT_BYTES = 3.5 * 1024 * 1024;
const MAX_CLIENT_CANVAS_DIMENSION = 3200;

export interface UploadedImageResult {
  url: string;
  storagePath: string;
}

async function compressOversizedImageIfPossible(
  file: File,
  maxBytes: number
): Promise<File> {
  if (
    typeof window === "undefined" ||
    file.size <= maxBytes ||
    file.type === "image/svg+xml"
  ) {
    return file;
  }

  let bitmap: ImageBitmap | null = null;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file;
  }

  try {
    const scale = Math.min(
      1,
      MAX_CLIENT_CANVAS_DIMENSION / Math.max(bitmap.width, bitmap.height)
    );
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.drawImage(bitmap, 0, 0, width, height);

    const qualities = [0.92, 0.85, 0.78, 0.7];
    for (const quality of qualities) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", quality)
      );
      if (blob && blob.size > 0 && blob.size <= maxBytes) {
        const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
        return new File([blob], `${baseName}.webp`, { type: "image/webp" });
      }
    }

    return file;
  } finally {
    bitmap.close();
  }
}

async function parseErrorResponse(res: Response, fallback: string): Promise<string> {
  const text = await res.text().catch(() => "");
  if (!text) return `${fallback} (HTTP ${res.status})`;
  try {
    const parsed = JSON.parse(text) as { error?: string };
    return parsed.error || `${fallback} (HTTP ${res.status})`;
  } catch {
    if (res.status === 413) {
      return "Image request exceeded serverless payload limit; switching to direct upload.";
    }
    return `${fallback} (HTTP ${res.status})`;
  }
}

/**
 * Uploads an admin image either through /api/admin/upload (<= 3.5 MB) or directly
 * to Supabase Storage for larger files (avoiding Vercel's 4.5 MB body limit),
 * and optimizes oversized (> maxBytes) raster photos cleanly when possible.
 */
export async function uploadStudioImage(
  file: File,
  bucket: StudioBucket,
  folder: string
): Promise<UploadedImageResult> {
  const maxBytes = getBucketMaxBytes(bucket);
  const preparedFile = await compressOversizedImageIfPossible(file, maxBytes);

  if (preparedFile.size <= 0 || preparedFile.size > maxBytes) {
    throw new Error(
      `File size is ${(preparedFile.size / (1024 * 1024)).toFixed(1)} MB; limit is ${Math.round(
        maxBytes / (1024 * 1024)
      )} MB.`
    );
  }

  if (preparedFile.size <= SERVER_PROXY_LIMIT_BYTES) {
    const formData = new FormData();
    formData.append("file", preparedFile);
    formData.append("bucket", bucket);
    formData.append("folder", folder);

    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      throw new Error(await parseErrorResponse(res, "Upload failed"));
    }

    const payload = (await res.json().catch(() => null)) as {
      url?: string;
      storagePath?: string;
      error?: string;
    } | null;

    if (!payload?.url || !payload?.storagePath) {
      throw new Error(payload?.error || "Upload failed: empty server response.");
    }

    return { url: payload.url, storagePath: payload.storagePath };
  }

  // Validate magic bytes client-side before requesting server-authorized upload path
  const headerSlice = new Uint8Array(
    await preparedFile.slice(0, 512).arrayBuffer()
  );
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
      fileName: preparedFile.name,
      fileSize: preparedFile.size,
      extension: detected.extension,
      mime: detected.mime,
    }),
  });

  if (!signRes.ok) {
    throw new Error(
      await parseErrorResponse(signRes, "Could not prepare storage upload")
    );
  }

  const signed = (await signRes.json().catch(() => null)) as {
    token?: string;
    storagePath?: string;
    url?: string;
    error?: string;
  } | null;

  if (!signed?.storagePath || !signed?.url) {
    throw new Error(signed?.error || "Could not prepare upload path.");
  }

  const supabase = createClient();

  if (signed.token) {
    const { error: signedUploadError } = await supabase.storage
      .from(bucket)
      .uploadToSignedUrl(signed.storagePath, signed.token, preparedFile, {
        contentType: detected.mime,
        cacheControl: "31536000",
      });

    if (!signedUploadError) {
      return { url: signed.url, storagePath: signed.storagePath };
    }
  }

  // Fallback to authenticated direct Storage upload under active-admin RLS policy
  const { error: directUploadError } = await supabase.storage
    .from(bucket)
    .upload(signed.storagePath, preparedFile, {
      contentType: detected.mime,
      cacheControl: "31536000",
      upsert: false,
    });

  if (directUploadError) {
    throw new Error(`Storage upload failed: ${directUploadError.message}`);
  }

  return { url: signed.url, storagePath: signed.storagePath };
}
