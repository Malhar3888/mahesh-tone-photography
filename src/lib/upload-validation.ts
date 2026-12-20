export const ALLOWED_BUCKETS = [
  "gallery",
  "branding",
  "services",
  "website-media",
] as const;

export type StudioBucket = (typeof ALLOWED_BUCKETS)[number];

const BUCKET_MAX_BYTES: Record<StudioBucket, number> = {
  gallery: 10 * 1024 * 1024,
  branding: 5 * 1024 * 1024,
  services: 5 * 1024 * 1024,
  "website-media": 10 * 1024 * 1024,
};

export interface DetectedImageType {
  mime: string;
  extension: string;
}

/**
 * Inspects file magic bytes instead of trusting file extensions or client MIME headers.
 */
export function detectImageTypeFromBytes(
  bytes: Uint8Array,
  allowSvg = false
): DetectedImageType | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: "image/jpeg", extension: "jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mime: "image/png", extension: "png" };
  }

  // WebP: "RIFF" .... "WEBP"
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mime: "image/webp", extension: "webp" };
  }

  // AVIF: .... "ftypavif" or "ftypavis"
  if (
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70 &&
    bytes[8] === 0x61 &&
    bytes[9] === 0x76 &&
    bytes[10] === 0x69
  ) {
    return { mime: "image/avif", extension: "avif" };
  }

  // SVG allowed strictly for branding logos (reject script tags)
  if (allowSvg) {
    const head = new TextDecoder().decode(bytes.slice(0, 512)).trimStart();
    if (
      (head.startsWith("<svg") || head.startsWith("<?xml")) &&
      head.includes("<svg")
    ) {
      const fullText = new TextDecoder().decode(bytes).toLowerCase();
      if (
        !fullText.includes("<script") &&
        !fullText.includes("onload=") &&
        !fullText.includes("onerror=")
      ) {
        return { mime: "image/svg+xml", extension: "svg" };
      }
    }
  }

  return null;
}

export function getBucketMaxBytes(bucket: StudioBucket): number {
  return BUCKET_MAX_BYTES[bucket];
}

export function isValidStudioBucket(value: string): value is StudioBucket {
  return (ALLOWED_BUCKETS as readonly string[]).includes(value);
}
