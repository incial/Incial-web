"use client";

import { useEffect, useRef } from "react";
import { useStageColors } from "@/lib/stageTone";
import {
  buildDotTable,
  drawGlobe,
  globeDotsUrl,
  LITE_FRAME_MS,
  MAX_PIXEL_RATIO,
  MAX_STEP_MS,
  SPIN_PER_MS,
  type DotTable,
  type GlobeColors,
  type GlobeWorkerMessage,
} from "@/lib/globe";

interface RotatingEarthProps {
  className?: string;
  /**
   * The lighter globe for phones and touch tablets: a sparser dots file (drawn a little larger, so
   * it reads the same) and 30 redraws a second instead of the screen's full rate.
   */
  lite?: boolean;
}

/** What the globe needs from the page: its size, and whether it should be turning. */
interface GlobeDriver {
  resize: (size: number, ratio: number) => void;
  play: () => void;
  pause: () => void;
  dispose: () => void;
}

/**
 * Draws in a background worker on an OffscreenCanvas, so the globe keeps turning smoothly while the
 * page below loads and runs its scripts. Null when the browser cannot hand a canvas to a worker.
 */
function startWorkerGlobe(canvas: HTMLCanvasElement, colors: GlobeColors, lite: boolean): GlobeDriver | null {
  if (typeof Worker === "undefined" || typeof canvas.transferControlToOffscreen !== "function") return null;
  let worker: Worker;
  try {
    worker = new Worker(new URL("./globe.worker.ts", import.meta.url));
  } catch {
    return null;
  }
  const send = (message: GlobeWorkerMessage, transfer: Transferable[] = []) => worker.postMessage(message, transfer);
  const offscreen = canvas.transferControlToOffscreen();
  send({ type: "init", canvas: offscreen, colors, lite, dotsUrl: globeDotsUrl(lite) }, [offscreen]);
  return {
    resize: (size, ratio) => send({ type: "resize", size, ratio }),
    play: () => send({ type: "play" }),
    pause: () => send({ type: "pause" }),
    dispose: () => worker.terminate(),
  };
}

/** The same globe drawn on the main thread, for browsers without OffscreenCanvas in workers. */
function startMainThreadGlobe(canvas: HTMLCanvasElement, colors: GlobeColors, lite: boolean): GlobeDriver | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  let table: DotTable | null = null;
  let size = 0;
  let spin = 0;
  let frame = 0;
  let lastFrameAt = 0;
  let lastDrawAt = 0;
  let disposed = false;
  const render = () => drawGlobe(ctx, size, table, spin, colors, lite);

  fetch(globeDotsUrl(lite))
    .then((response) => (response.ok ? response.json() : null))
    .then((dots: unknown) => {
      if (disposed) return;
      table = buildDotTable(dots);
      render();
    })
    // without the dots the globe is still drawn as a plain disc
    .catch(() => undefined);

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    spin += Math.min(now - lastFrameAt, MAX_STEP_MS) * SPIN_PER_MS;
    lastFrameAt = now;
    if (lite && now - lastDrawAt < LITE_FRAME_MS) return;
    lastDrawAt = now;
    render();
  };

  return {
    resize: (next, ratio) => {
      size = next;
      canvas.width = Math.round(size * ratio);
      canvas.height = Math.round(size * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      render();
    },
    play: () => {
      if (frame) return;
      lastFrameAt = performance.now();
      frame = requestAnimationFrame(tick);
    },
    pause: () => {
      cancelAnimationFrame(frame);
      frame = 0;
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frame);
    },
  };
}

/**
 * A halftone globe turning slowly: an ocean disc with a soft edge and the land as small dots. It
 * turns only while on screen and the tab is visible, and holds still for visitors who prefer
 * reduced motion. The canvas is created here (not rendered by React), because a canvas handed to a
 * worker can never be handed over again, and React may run this effect twice on the same element.
 */
export default function RotatingEarth({ className = "", lite = false }: RotatingEarthProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const colors = useStageColors();

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const canvas = document.createElement("canvas");
    canvas.className = "relative block h-full w-full rounded-full bg-transparent";
    canvas.setAttribute("aria-hidden", "true");
    wrapper.appendChild(canvas);

    const globeColors: GlobeColors = { ocean: colors.globeOcean, edge: colors.globeEdge, dots: colors.globeDots };
    const driver = startWorkerGlobe(canvas, globeColors, lite) ?? startMainThreadGlobe(canvas, globeColors, lite);
    if (!driver) {
      canvas.remove();
      return;
    }

    let size = 0;
    const fit = () => {
      const { width, height } = wrapper.getBoundingClientRect();
      const next = Math.max(1, Math.floor(Math.min(width, height)));
      if (next === size) return;
      size = next;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      driver.resize(size, Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
    };

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let onScreen = true;
    let playing = false;
    const update = () => {
      const shouldPlay = onScreen && !document.hidden && !reducedMotion;
      if (shouldPlay === playing) return;
      playing = shouldPlay;
      if (playing) driver.play();
      else driver.pause();
    };

    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    visibility.observe(wrapper);
    document.addEventListener("visibilitychange", update);
    const resize = new ResizeObserver(fit);
    resize.observe(wrapper);
    fit();
    update();

    return () => {
      visibility.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", update);
      driver.dispose();
      canvas.remove();
    };
  }, [colors, lite]);

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      {/* the glow is a static shadow behind the canvas: a CSS filter on the canvas itself would be
          re-rendered on every frame of the rotation */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-[2.4%] rounded-full"
        style={{
          boxShadow: "0 0 40px rgba(100, 150, 255, 0.4), 0 0 80px rgba(100, 150, 255, 0.2)",
        }}
      />
    </div>
  );
}
