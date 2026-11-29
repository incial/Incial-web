import { STORAGE_FOLDERS } from "@/lib/storageFolders";

/**
 * The standard every client logo meets, so the logo wall on the home page reads as one even row:
 * a transparent PNG, SVG or WebP, cropped tight to the mark, of a sensible shape and resolution.
 * Shared by the admin (which checks and trims a logo before uploading it) and the upload route
 * (which checks it again). Client-safe: no server imports.
 */

/** Formats that can carry a transparent background (JPEG cannot). */
export const LOGO_TYPES = ["image/png", "image/svg+xml", "image/webp"] as const;
export const LOGO_MAX_BYTES = 1024 * 1024;
/** The longest side of a raster logo, in pixels (sharp on high-density screens at the wall's size). */
export const LOGO_MIN_LONG_SIDE = 600;
/** Width ÷ height: from a near-square mark to a long wordmark; anything beyond reads as a sliver. */
export const LOGO_MIN_ASPECT = 0.6;
export const LOGO_MAX_ASPECT = 5;
/** A corner pixel more opaque than this (0–255) counts as a filled background. */
export const LOGO_CORNER_ALPHA_MAX = 16;

/** What an admin is told about client logos, next to the upload field. */
export const LOGO_GUIDANCE =
  "Transparent PNG, SVG or WebP, up to 1 MB, at least 600 px on its longest side, no background box. Empty margins are trimmed automatically so every logo sits at the same size.";

/** The folders that hold client logos (today's, and the one used before uploads were organised by page). */
export function isLogoFolder(folder: string): boolean {
  return folder === STORAGE_FOLDERS.shared.clientLogos || folder === "clients" || folder.startsWith("clients/");
}

export type LogoCheck = { ok: true } | { ok: false; error: string };

export function checkLogoType(mimeType: string, size: number): LogoCheck {
  if (!(LOGO_TYPES as readonly string[]).includes(mimeType)) {
    return { ok: false, error: "Client logos must be a transparent PNG, SVG or WebP (JPEG cannot be transparent)." };
  }
  if (size > LOGO_MAX_BYTES) return { ok: false, error: "Client logos must be 1 MB or smaller." };
  return { ok: true };
}

export function checkLogoShape(width: number, height: number): LogoCheck {
  if (Math.max(width, height) < LOGO_MIN_LONG_SIDE) {
    return { ok: false, error: `The logo is too small (${width}×${height}). Its longest side must be at least ${LOGO_MIN_LONG_SIDE} px.` };
  }
  const aspect = width / height;
  if (aspect < LOGO_MIN_ASPECT || aspect > LOGO_MAX_ASPECT) {
    return { ok: false, error: `The logo's shape (${width}×${height}) is too ${aspect < LOGO_MIN_ASPECT ? "tall" : "wide"}. Crop it so it is between ${LOGO_MIN_ASPECT}:1 and ${LOGO_MAX_ASPECT}:1.` };
  }
  return { ok: true };
}

/** The logo slot on the home page's wall, width ÷ height (the same at every screen size, about 12 × 5). */
const SLOT_ASPECT = 2.45;
/** The share of the slot each logo covers, whatever its shape: sets how large the wall reads. */
const LOGO_FILL = 0.5;

/**
 * How large to draw a logo of the given shape (width ÷ height) inside its slot, as fractions of the
 * slot's width and height, so every logo covers the same area: long wordmarks come down, compact
 * marks go up, and none outgrows the slot. Keeps the logo's own proportions.
 */
export function balancedLogoBox(aspect: number): { width: number; height: number } {
  if (!Number.isFinite(aspect) || aspect <= 0) return { width: 1, height: 1 };
  let width = Math.sqrt((LOGO_FILL * aspect) / SLOT_ASPECT);
  let height = Math.sqrt((LOGO_FILL * SLOT_ASPECT) / aspect);
  if (width > 1) {
    height /= width;
    width = 1;
  }
  if (height > 1) {
    width /= height;
    height = 1;
  }
  return { width, height };
}
