/**
 * Draws the intro globe off the main thread, on a canvas handed over by RotatingEarth
 * (`transferControlToOffscreen`). It loads and parses the land dots itself, so none of that work
 * touches the page either; the page only tells it the size and when to play or pause.
 */
import {
  buildDotTable,
  drawGlobe,
  LITE_FRAME_MS,
  MAX_STEP_MS,
  SPIN_PER_MS,
  type DotTable,
  type GlobeColors,
  type GlobeWorkerMessage,
} from "@/lib/globe";

/** The parts of a dedicated worker's global scope used here (the project's types are DOM-only). */
interface WorkerScope {
  onmessage: ((event: MessageEvent<GlobeWorkerMessage>) => void) | null;
  requestAnimationFrame?: (callback: (now: number) => void) => number;
  cancelAnimationFrame?: (handle: number) => void;
}

const scope = self as unknown as WorkerScope;
const FALLBACK_FRAME_MS = 1000 / 60;

let ctx: OffscreenCanvasRenderingContext2D | null = null;
let canvas: OffscreenCanvas | null = null;
let colors: GlobeColors = { ocean: "#000", edge: "#000", dots: "#000" };
let lite = false;
let table: DotTable | null = null;
let size = 0;
let spin = 0;
let playing = false;
let handle = 0;
let lastFrameAt = 0;
let lastDrawAt = 0;

const render = () => {
  if (ctx) drawGlobe(ctx, size, table, spin, colors, lite);
};

// workers without requestAnimationFrame fall back to a ~60 fps timer
const nextFrame = (callback: (now: number) => void): number =>
  scope.requestAnimationFrame ? scope.requestAnimationFrame(callback) : Number(setTimeout(() => callback(performance.now()), FALLBACK_FRAME_MS));
const cancelFrame = (id: number) => (scope.cancelAnimationFrame ? scope.cancelAnimationFrame(id) : clearTimeout(id));

const tick = (now: number) => {
  if (!playing) return;
  handle = nextFrame(tick);
  spin += Math.min(now - lastFrameAt, MAX_STEP_MS) * SPIN_PER_MS;
  lastFrameAt = now;
  // the lighter globe skips frames that come sooner than its own rate (the spin still advances)
  if (lite && now - lastDrawAt < LITE_FRAME_MS) return;
  lastDrawAt = now;
  render();
};

scope.onmessage = (event) => {
  const message = event.data;
  switch (message.type) {
    case "init":
      canvas = message.canvas;
      ctx = canvas.getContext("2d");
      colors = message.colors;
      lite = message.lite;
      fetch(message.dotsUrl)
        .then((response) => (response.ok ? response.json() : null))
        .then((dots: unknown) => {
          table = buildDotTable(dots);
          render();
        })
        // without the dots the globe is still drawn as a plain disc
        .catch(() => undefined);
      break;
    case "resize":
      if (!canvas || !ctx) return;
      size = message.size;
      canvas.width = Math.round(size * message.ratio);
      canvas.height = Math.round(size * message.ratio);
      ctx.setTransform(message.ratio, 0, 0, message.ratio, 0, 0);
      render();
      break;
    case "play":
      if (playing) return;
      playing = true;
      lastFrameAt = performance.now();
      handle = nextFrame(tick);
      break;
    case "pause":
      playing = false;
      cancelFrame(handle);
      break;
  }
};
