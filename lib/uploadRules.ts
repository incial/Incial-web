import { checkLogoShape, checkLogoType } from "@/lib/logoRules";

/** What may be uploaded: the file's type decides its extension, never the name the user gave it. */
export const ALLOWED_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "image/svg+xml": "svg",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

/** A folder under incial-web/, e.g. "images/about" or "clients"; no "..", no leading slash. */
export const FOLDER_PATTERN = /^[a-z0-9_-]+(\/[a-z0-9_-]+)*$/i;

export type FileCheck = { ok: true; ext: string; isVideo: boolean } | { ok: false; status: number; error: string };

export function checkFile(file: File): FileCheck {
  const ext = ALLOWED_TYPES[file.type];
  if (!ext) return { ok: false, status: 415, error: "Unsupported file type. Use PNG, JPEG, WebP, GIF, AVIF, SVG, MP4 or WebM." };
  const isVideo = file.type.startsWith("video/");
  const max = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (file.size > max) {
    return { ok: false, status: 413, error: isVideo ? "Video too large. Maximum size is 50 MB." : "File too large. Maximum size is 10 MB." };
  }
  return { ok: true, ext, isVideo };
}

/** The folder from a form field, cleaned; "" for none, null when it is not allowed. */
export function cleanFolder(raw: unknown): string | null {
  const folder = String(raw ?? "").trim().replace(/^\/+|\/+$/g, "");
  if (!folder) return "";
  return FOLDER_PATTERN.test(folder) ? folder : null;
}

/** Reads pixel dimensions from PNG, JPEG, GIF, or WebP headers without external dependencies. */
export function readImageDimensions(bytes: Uint8Array, mimeType: string): { width: number; height: number } | null {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  if (mimeType === "image/png" && bytes.length >= 24 && dv.getUint32(0) === 0x89504e47) {
    return { width: dv.getUint32(16), height: dv.getUint32(20) };
  }

  if (mimeType === "image/gif" && bytes.length >= 10 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) {
    return { width: dv.getUint16(6, true), height: dv.getUint16(8, true) };
  }

  if (mimeType === "image/jpeg" && bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let i = 2;
    while (i + 4 <= bytes.length) {
      if (bytes[i] !== 0xff) break;
      const marker = bytes[i + 1];
      if (marker === 0xd9 || marker === 0xda) break;
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        if (i + 9 > bytes.length) break;
        return { width: dv.getUint16(i + 7), height: dv.getUint16(i + 5) };
      }
      const segmentLength = dv.getUint16(i + 2);
      if (segmentLength < 2) break;
      i += 2 + segmentLength;
    }
    return null;
  }

  if (mimeType === "image/webp" && bytes.length >= 30 && dv.getUint32(0) === 0x52494646 && dv.getUint32(8) === 0x57454250) {
    const chunk = String.fromCharCode(bytes[12], bytes[13], bytes[14], bytes[15]);
    if (chunk === "VP8 " && bytes.length >= 30) {
      return { width: dv.getUint16(26, true) & 0x3fff, height: dv.getUint16(28, true) & 0x3fff };
    }
    if (chunk === "VP8L" && bytes.length >= 25) {
      const bits = dv.getUint32(21, true);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    if (chunk === "VP8X" && bytes.length >= 30) {
      const width = 1 + (bytes[24] | (bytes[25] << 8) | (bytes[26] << 16));
      const height = 1 + (bytes[27] | (bytes[28] << 8) | (bytes[29] << 16));
      return { width, height };
    }
  }

  return null;
}

export type DimensionCheck = { ok: true } | { ok: false; status: number; error: string };

/**
 * Whether a PNG or WebP can hold transparency: a PNG with an alpha channel (colour type 4 or 6) or a
 * tRNS chunk, a WebP with its alpha flag (extended format) or a lossless one marked as having alpha.
 */
export function hasAlphaChannel(bytes: Uint8Array, mimeType: string): boolean {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (mimeType === "image/png" && bytes.length >= 33 && dv.getUint32(0) === 0x89504e47) {
    const colourType = bytes[25];
    if (colourType === 4 || colourType === 6) return true;
    // walk the chunks up to the image data for a tRNS (transparency) chunk
    let offset = 8;
    while (offset + 8 <= bytes.length) {
      const length = dv.getUint32(offset);
      const type = String.fromCharCode(bytes[offset + 4], bytes[offset + 5], bytes[offset + 6], bytes[offset + 7]);
      if (type === "tRNS") return true;
      if (type === "IDAT" || type === "IEND") return false;
      offset += 12 + length;
    }
    return false;
  }
  if (mimeType === "image/webp" && bytes.length >= 30 && dv.getUint32(0) === 0x52494646 && dv.getUint32(8) === 0x57454250) {
    const chunk = String.fromCharCode(bytes[12], bytes[13], bytes[14], bytes[15]);
    if (chunk === "VP8X") return (bytes[20] & 0x10) !== 0;
    if (chunk === "VP8L" && bytes.length >= 25) return ((dv.getUint32(21, true) >> 28) & 1) === 1;
    return false;
  }
  return false;
}

/**
 * The client-logo standard (lib/logoRules.ts), checked on the server: a transparent PNG, SVG or WebP
 * of a sensible size and shape. The admin also checks that the corners are clear and trims margins
 * before uploading; this makes sure nothing that skipped those checks gets stored.
 */
export function checkClientLogo(bytes: Uint8Array, mimeType: string): DimensionCheck {
  const type = checkLogoType(mimeType, bytes.byteLength);
  if (!type.ok) return { ok: false, status: 400, error: type.error };
  if (mimeType === "image/svg+xml") return { ok: true };
  // the name says PNG or WebP but the content is a JPEG (a renamed file): it cannot be transparent
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { ok: false, status: 400, error: "This file is a JPEG renamed to look like a PNG or WebP, so it cannot be transparent. Export the logo again as a real PNG or WebP with a transparent background." };
  }
  const dims = readImageDimensions(bytes, mimeType);
  if (!dims) return { ok: false, status: 400, error: "Could not read the logo's size. Please upload a valid PNG, SVG or WebP." };
  const shape = checkLogoShape(dims.width, dims.height);
  if (!shape.ok) return { ok: false, status: 400, error: shape.error };
  if (!hasAlphaChannel(bytes, mimeType)) {
    return { ok: false, status: 400, error: "Client logos need a transparent background. Export the logo as a PNG or WebP with transparency." };
  }
  return { ok: true };
}
