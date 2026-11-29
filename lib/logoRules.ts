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
/**
 * The logo wall's standard shape, width ÷ height, taken from MIRACO's logo (1908 × 532): a horizontal
 * logo about 3.6 times as wide as it is tall. Logos between the two limits sit well beside it; any
 * other shape is shown as the client's name until a horizontal version is uploaded.
 */
export const LOGO_REFERENCE_ASPECT = 3.6;
export const LOGO_MIN_ASPECT = 2.5;
export const LOGO_MAX_ASPECT = 5;
/** A corner pixel more opaque than this (0–255) counts as a filled background. */
export const LOGO_CORNER_ALPHA_MAX = 16;

/** What an admin is told about client logos, next to the upload field. */
export const LOGO_GUIDANCE =
  `A horizontal logo about ${LOGO_REFERENCE_ASPECT}:1 (between ${LOGO_MIN_ASPECT}:1 and ${LOGO_MAX_ASPECT}:1, like MIRACO's): transparent PNG, SVG or WebP, up to 1 MB, at least 600 px wide. Empty margins are trimmed automatically so every logo sits at the same size.`;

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
    return {
      ok: false,
      error: `The logo's shape (${width}×${height}, ${aspect.toFixed(1)}:1) is too ${aspect < LOGO_MIN_ASPECT ? "narrow" : "wide"}. Use a horizontal logo about ${LOGO_REFERENCE_ASPECT}:1, between ${LOGO_MIN_ASPECT}:1 and ${LOGO_MAX_ASPECT}:1.`,
    };
  }
  return { ok: true };
}

/**
 * Where every logo is drawn inside its slot on the home page's wall, as fractions of the slot's width
 * and height: the size MIRACO's logo is shown at. Each logo is fitted inside this box keeping its own
 * proportions, so logos of the standard shape all come out the same size.
 */
export const LOGO_BOX = { width: 0.86, height: 0.58 } as const;
/** The box's own shape in pixels (the slot is about 2.45 times as wide as it is tall). */
const SLOT_ASPECT = 2.45;
const BOX_ASPECT = (LOGO_BOX.width * SLOT_ASPECT) / LOGO_BOX.height;

/**
 * How large to draw artwork of the given shape (width ÷ height) inside the logo box, as fractions of
 * the box's width and height: as large as fits, keeping its proportions.
 */
export function fitInLogoBox(aspect: number): { width: number; height: number } {
  if (!Number.isFinite(aspect) || aspect <= 0) return { width: 1, height: 1 };
  return aspect >= BOX_ASPECT ? { width: 1, height: BOX_ASPECT / aspect } : { width: aspect / BOX_ASPECT, height: 1 };
}
