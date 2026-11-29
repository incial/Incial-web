import { LOGO_CORNER_ALPHA_MAX, LOGO_MAX_ASPECT, LOGO_MIN_ASPECT, LOGO_REFERENCE_ASPECT } from "./logoRules";
import { normalizeImageUrl } from "./imageUtils";

/**
 * Looks at an uploaded client logo in the browser: where its artwork actually is (ignoring empty
 * margins and a plain background), its shape, and whether it meets the logo rules. The home page's
 * logo wall uses this to size every logo by its artwork, and to show a client's name instead of a
 * logo that does not fit; the admin uses it to flag logos that need replacing. Client-only.
 */

/** Where the artwork sits inside the image, as fractions of its width and height. */
export interface LogoCrop {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface LogoInspection {
  /** The artwork's own width ÷ height (margins excluded). */
  aspect: number;
  crop: LogoCrop;
  /** The image has a solid background instead of a transparent one. */
  solidBackground: boolean;
  /** The logo matches the wall's standard shape and is shown (otherwise the client's name is). */
  usable: boolean;
  /** Why the logo should be replaced, in plain words (empty when it meets every rule). */
  issues: string[];
}

/** The longest side the image is scaled to before it is examined (plenty to find the artwork). */
const SAMPLE_PX = 320;
/** How different from the background colour a pixel must be to count as artwork (sum of R, G, B). */
const INK_DISTANCE = 48;
/**
 * A solid background lighter than this (0 black .. 1 white) disappears on the white wall, so the
 * artwork is cropped out of it; a darker one is part of the logo (a badge, like MIRACO's) and kept.
 */
const LIGHT_BACKGROUND = 0.85;

const FULL_CROP: LogoCrop = { left: 0, top: 0, width: 1, height: 1 };

function luminance(r: number, g: number, b: number): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

const WANTED = `a horizontal logo about ${LOGO_REFERENCE_ASPECT}:1 (between ${LOGO_MIN_ASPECT}:1 and ${LOGO_MAX_ASPECT}:1, like MIRACO's)`;

function shapeIssue(aspect: number): string | null {
  if (aspect > LOGO_MAX_ASPECT) return `Its artwork is too wide (${aspect.toFixed(1)}:1). Upload ${WANTED}.`;
  if (aspect < LOGO_MIN_ASPECT) return `Its artwork is too narrow (${aspect.toFixed(1)}:1). Upload ${WANTED}.`;
  return null;
}

/** Judges a loaded image (same-origin, or the pixels cannot be read and only its shape is judged). */
export function inspectLogoImage(image: HTMLImageElement): LogoInspection | null {
  const { naturalWidth, naturalHeight } = image;
  if (!naturalWidth || !naturalHeight) return null;
  const scale = Math.min(1, SAMPLE_PX / Math.max(naturalWidth, naturalHeight));
  const width = Math.max(1, Math.round(naturalWidth * scale));
  const height = Math.max(1, Math.round(naturalHeight * scale));

  let pixels: Uint8ClampedArray;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("no 2d context");
    context.drawImage(image, 0, 0, width, height);
    pixels = context.getImageData(0, 0, width, height).data;
  } catch {
    // pixels not readable (another site without CORS): judge the shape of the whole image only
    const aspect = naturalWidth / naturalHeight;
    const issue = shapeIssue(aspect);
    return { aspect, crop: FULL_CROP, solidBackground: false, usable: !issue, issues: issue ? [issue] : [] };
  }

  // the top-left pixel tells a transparent image from one with a solid background, and its colour
  const solidBackground = pixels[3] > LOGO_CORNER_ALPHA_MAX;
  const [bgR, bgG, bgB] = [pixels[0], pixels[1], pixels[2]];
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const ink = solidBackground
        ? Math.abs(pixels[i] - bgR) + Math.abs(pixels[i + 1] - bgG) + Math.abs(pixels[i + 2] - bgB) > INK_DISTANCE
        : pixels[i + 3] > LOGO_CORNER_ALPHA_MAX;
      if (!ink) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < 0) return { aspect: 1, crop: FULL_CROP, solidBackground, usable: false, issues: ["The image looks empty."] };

  // a dark background is the logo's own badge: it is kept whole; otherwise only the artwork shows
  const darkBackground = solidBackground && luminance(bgR, bgG, bgB) < LIGHT_BACKGROUND;
  const crop: LogoCrop = darkBackground
    ? FULL_CROP
    : {
        left: minX / width,
        top: minY / height,
        width: (maxX - minX + 1) / width,
        height: (maxY - minY + 1) / height,
      };
  // the artwork's shape in the original image's proportions
  const aspect = (crop.width * naturalWidth) / (crop.height * naturalHeight);
  const shape = shapeIssue(aspect);
  return { aspect, crop, solidBackground, usable: !shape, issues: shape ? [shape] : [] };
}

const cache = new Map<string, Promise<LogoInspection | null>>();

/** Loads and inspects a logo once per address (the marquee draws each logo several times). */
export function inspectLogo(src: string): Promise<LogoInspection | null> {
  const url = normalizeImageUrl(src);
  const cached = cache.get(url);
  if (cached) return cached;
  const result = new Promise<LogoInspection | null>((resolve) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.decoding = "async";
    image.onload = () => resolve(inspectLogoImage(image));
    image.onerror = () => resolve(null);
    image.src = url;
  });
  cache.set(url, result);
  return result;
}
