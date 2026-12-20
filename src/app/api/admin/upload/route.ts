import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import {
  detectImageTypeFromBytes,
  getBucketMaxBytes,
  isValidStudioBucket,
} from "@/lib/upload-validation";
import { sanitizeStorageFilename } from "@/lib/utils";
import { requireAdmin } from "@/services/auth.service";

export async function POST(request: Request) {
  try {
    const { supabase } = await requireAdmin();
    const formData = await request.formData();

    const file = formData.get("file");
    const rawBucket = String(formData.get("bucket") ?? "gallery");
    const rawFolder = String(formData.get("folder") ?? "uploads");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select an image file to upload." },
        { status: 400 }
      );
    }

    if (!isValidStudioBucket(rawBucket)) {
      return NextResponse.json(
        { error: "Unsupported storage bucket." },
        { status: 400 }
      );
    }

    const maxBytes = getBucketMaxBytes(rawBucket);
    if (file.size <= 0 || file.size > maxBytes) {
      return NextResponse.json(
        {
          error: `File size must be between 1 byte and ${Math.round(
            maxBytes / (1024 * 1024)
          )} MB.`,
        },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    const detected = detectImageTypeFromBytes(
      bytes,
      rawBucket === "branding"
    );

    if (!detected) {
      return NextResponse.json(
        {
          error:
            "Unsupported or invalid image file. Allowed formats: JPG, PNG, WebP, AVIF.",
        },
        { status: 400 }
      );
    }

    const safeFolder = sanitizeStorageFilename(rawFolder) || "uploads";
    const originalBase = sanitizeStorageFilename(
      file.name.replace(/\.[^.]+$/, "")
    );
    const storagePath = `${safeFolder}/${randomUUID()}-${originalBase}.${detected.extension}`;

    const { error: uploadError } = await supabase.storage
      .from(rawBucket)
      .upload(storagePath, bytes, {
        contentType: detected.mime,
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: uploadError.message },
        { status: 500 }
      );
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(rawBucket).getPublicUrl(storagePath);

    return NextResponse.json({
      url: publicUrl,
      storagePath,
      mime: detected.mime,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Upload failed.";
    const status = message.toLowerCase().includes("unauthorized") ||
      message.toLowerCase().includes("authentication")
      ? 401
      : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
