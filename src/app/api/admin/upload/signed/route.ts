import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ALLOWED_BUCKETS,
  getBucketMaxBytes,
} from "@/lib/upload-validation";
import { sanitizeStorageFilename } from "@/lib/utils";
import { requireAdmin } from "@/services/auth.service";

const ALLOWED_EXTENSIONS = ["jpg", "png", "webp", "avif", "svg"] as const;

const signedUploadSchema = z.object({
  bucket: z.enum(ALLOWED_BUCKETS),
  folder: z.string().trim().min(1).max(80).default("uploads"),
  fileName: z.string().trim().min(1).max(200),
  fileSize: z.number().int().positive(),
  extension: z.enum(ALLOWED_EXTENSIONS),
  mime: z.string().trim().min(1).max(100),
});

/**
 * Issues a short-lived signed upload URL for authenticated admins so large
 * images (5-10 MB) can upload directly to Supabase Storage without hitting
 * Vercel's 4.5 MB Serverless Function request body limit.
 */
export async function POST(request: Request) {
  try {
    const { supabase } = await requireAdmin();
    const body = await request.json();
    const parsed = signedUploadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid upload metadata." },
        { status: 400 }
      );
    }

    const { bucket, folder, fileName, fileSize, extension, mime } = parsed.data;

    if (extension === "svg" && bucket !== "branding") {
      return NextResponse.json(
        { error: "SVG files are only allowed in the branding bucket." },
        { status: 400 }
      );
    }

    const maxBytes = getBucketMaxBytes(bucket);
    if (fileSize > maxBytes) {
      return NextResponse.json(
        {
          error: `File size must be between 1 byte and ${Math.round(
            maxBytes / (1024 * 1024)
          )} MB.`,
        },
        { status: 400 }
      );
    }

    const safeFolder = sanitizeStorageFilename(folder) || "uploads";
    const originalBase =
      sanitizeStorageFilename(fileName.replace(/\.[^.]+$/, "")) || "image";
    const storagePath = `${safeFolder}/${randomUUID()}-${originalBase}.${extension}`;

    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUploadUrl(storagePath);

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Failed to initialize signed upload." },
        { status: 500 }
      );
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(bucket).getPublicUrl(storagePath);

    return NextResponse.json({
      token: data.token,
      storagePath,
      url: publicUrl,
      mime,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed.";
    const status =
      message.toLowerCase().includes("unauthorized") ||
      message.toLowerCase().includes("authentication")
        ? 401
        : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
