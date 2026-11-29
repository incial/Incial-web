import { LOGO_CORNER_ALPHA_MAX, checkLogoShape, checkLogoType, type LogoCheck } from "@/lib/logoRules";

/** Pixels whose opacity is at or below this (0–255) count as empty when trimming margins. */
const EMPTY_ALPHA = 8;

export type PreparedLogo = { ok: true; file: File } | { ok: false; error: string };

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("unreadable"));
    };
    image.src = url;
  });
}

/** The smallest box holding every visible pixel, or null when the image is entirely empty. */
function visibleBounds(pixels: Uint8ClampedArray, width: number, height: number) {
  let top = height;
  let left = width;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (pixels[(y * width + x) * 4 + 3] > EMPTY_ALPHA) {
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        bottom = y;
      }
    }
  }
  return right < 0 ? null : { left, top, width: right - left + 1, height: bottom - top + 1 };
}

function toPngFile(canvas: HTMLCanvasElement, name: string): Promise<File | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob ? new File([blob], name.replace(/\.[^.]+$/, "") + ".png", { type: "image/png" }) : null), "image/png");
  });
}

/**
 * Checks a client logo against the standard (lib/logoRules.ts) in the browser and, for PNG and
 * WebP, trims its empty transparent margins so every logo arrives cropped tight to the mark and
 * sits at the same size on the site. Rejects logos on a solid background (their corners are filled).
 * SVGs are checked for type and size only.
 */
export async function prepareLogo(file: File): Promise<PreparedLogo> {
  const type: LogoCheck = checkLogoType(file.type, file.size);
  if (!type.ok) return type;
  if (file.type === "image/svg+xml") return { ok: true, file };

  let image: HTMLImageElement;
  try {
    image = await loadImage(file);
  } catch {
    return { ok: false, error: "This image could not be read. Please export the logo again as a PNG or WebP." };
  }
  const width = image.naturalWidth;
  const height = image.naturalHeight;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return { ok: true, file };
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, width, height).data;

  // a logo on a box or a filled background has opaque corners; a clean one has clear corners
  const corners = [0, width - 1, (height - 1) * width, height * width - 1];
  const filledCorners = corners.filter((index) => pixels[index * 4 + 3] > LOGO_CORNER_ALPHA_MAX).length;
  if (filledCorners >= 3) {
    return { ok: false, error: "This logo sits on a solid background. Please upload a version with a transparent background (no box behind it)." };
  }

  const bounds = visibleBounds(pixels, width, height);
  if (!bounds) return { ok: false, error: "This image is empty (fully transparent)." };

  const shape = checkLogoShape(bounds.width, bounds.height);
  if (!shape.ok) return shape;

  // already tight: keep the original file as it is
  if (bounds.width === width && bounds.height === height) return { ok: true, file };

  const trimmed = document.createElement("canvas");
  trimmed.width = bounds.width;
  trimmed.height = bounds.height;
  trimmed.getContext("2d")?.drawImage(canvas, bounds.left, bounds.top, bounds.width, bounds.height, 0, 0, bounds.width, bounds.height);
  const output = await toPngFile(trimmed, file.name);
  if (!output) return { ok: false, error: "The logo could not be prepared. Please try again." };
  const size = checkLogoType(output.type, output.size);
  return size.ok ? { ok: true, file: output } : size;
}
