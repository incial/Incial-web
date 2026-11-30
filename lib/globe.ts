/**
 * The intro globe's drawing, shared by the background worker (components/features/home/globe.worker.ts)
 * and the main-thread fallback in RotatingEarth. Plain arithmetic, no DOM: it runs in either place.
 */

/** In the lighter globe (phones, touch tablets): redraw at most this often (ms). */
export const LITE_FRAME_MS = 1000 / 30;
/** How fast the globe turns, in radians per millisecond (30 degrees a second). */
export const SPIN_PER_MS = (30 * Math.PI) / 180 / 1000;
/** A slow frame (or a return from a background tab) turns the globe at most this far. */
export const MAX_STEP_MS = 50;
/** Sharper than this costs more to draw than it shows. */
export const MAX_PIXEL_RATIO = 1.5;
/**
 * The globe's own land dots, a thinned copy of the world map's (scripts/generate-globe-dots.mjs):
 * one flat list [lng, lat, lng, lat, ...] in degrees. Phones and touch tablets load a sparser one.
 */
export const GLOBE_DOTS_URL = "/data/globe-dots.json";
export const GLOBE_DOTS_LITE_URL = "/data/globe-dots-lite.json";
export const globeDotsUrl = (lite: boolean): string => (lite ? GLOBE_DOTS_LITE_URL : GLOBE_DOTS_URL);

/** The globe's radius as a share of the canvas size (room for the edge line). */
const RADIUS_SHARE = 1 / 2.1;
/** Side of each square land dot, in CSS pixels. */
const DOT_SIZE = 2.6;
const LITE_DOT_SIZE = 3.2;
const DEGREES = Math.PI / 180;

export interface GlobeColors {
  ocean: string;
  edge: string;
  dots: string;
}

/** Each dot's latitude as cosine and sine, and its longitude in radians, worked out once. */
export interface DotTable {
  cosLat: Float32Array;
  sinLat: Float32Array;
  lng: Float32Array;
}

function isFlatDotList(value: unknown): value is number[] {
  return Array.isArray(value) && value.length % 2 === 0 && value.every((number) => typeof number === "number");
}

/** Builds the dot table from a globe-dots file's contents; null when it is not a flat list of pairs. */
export function buildDotTable(dots: unknown): DotTable | null {
  if (!isFlatDotList(dots) || dots.length === 0) return null;
  const count = dots.length / 2;
  const table: DotTable = { cosLat: new Float32Array(count), sinLat: new Float32Array(count), lng: new Float32Array(count) };
  for (let index = 0; index < count; index++) {
    const lng = dots[index * 2];
    const lat = dots[index * 2 + 1];
    table.cosLat[index] = Math.cos(lat * DEGREES);
    table.sinLat[index] = Math.sin(lat * DEGREES);
    table.lng[index] = lng * DEGREES;
  }
  return table;
}

type Context2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/**
 * Draws one frame: the ocean disc with its edge, then every land dot facing the viewer (an
 * orthographic projection turned `spin` radians about the poles) as one path and one fill.
 * `size` is in CSS pixels; the context's transform already maps them to device pixels.
 */
export function drawGlobe(ctx: Context2D, size: number, table: DotTable | null, spin: number, colors: GlobeColors, lite: boolean): void {
  if (!size) return;
  const centre = size / 2;
  const radius = size * RADIUS_SHARE;
  ctx.clearRect(0, 0, size, size);

  ctx.beginPath();
  ctx.arc(centre, centre, radius, 0, 2 * Math.PI);
  ctx.fillStyle = colors.ocean;
  ctx.fill();
  ctx.strokeStyle = colors.edge;
  ctx.lineWidth = 2;
  ctx.stroke();

  if (!table) return;
  const dotSize = lite ? LITE_DOT_SIZE : DOT_SIZE;
  const half = dotSize / 2;
  const { cosLat, sinLat, lng } = table;
  ctx.fillStyle = colors.dots;
  ctx.beginPath();
  for (let index = 0; index < lng.length; index++) {
    const angle = lng[index] + spin;
    // the far side of the globe faces away
    if (cosLat[index] * Math.cos(angle) <= 0) continue;
    ctx.rect(centre + radius * cosLat[index] * Math.sin(angle) - half, centre - radius * sinLat[index] - half, dotSize, dotSize);
  }
  ctx.fill();
}

/** Messages from RotatingEarth to the globe worker. */
export type GlobeWorkerMessage =
  | { type: "init"; canvas: OffscreenCanvas; colors: GlobeColors; lite: boolean; dotsUrl: string }
  | { type: "resize"; size: number; ratio: number }
  | { type: "play" }
  | { type: "pause" };
