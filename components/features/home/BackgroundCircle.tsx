"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";

// The globe is canvas-only (drawn in a worker where possible), so skip SSR.
const RotatingEarth = dynamic(() => import("./RotatingEarth"), { ssr: false });

interface BackgroundCircleProps {
  wordIndex: number;
  totalWords: number;
  /** Draws the lighter globe (phones): fewer dots, fewer frames. */
  lite?: boolean;
}

/** Globe diameter as a share of the screen's shorter side, with limits (px). */
const SIZE_VMIN = 0.56;
const MIN_SIZE_PX = 192;
const MAX_SIZE_PX = 576;
/** At the start only this much of the globe's top peeks above the bottom edge (share of height). */
const PEEK = 0.05;
/** Where the globe's centre ends up behind the text (share of height from the top). */
const REST_CENTER = 0.54;
/** How long each step of the rise takes (ms). */
const RISE_MS = 380;

/** The screen size as "width x height" (a string, so an unchanged size reads as the same value). */
function readViewport(): string {
  return `${window.innerWidth}x${window.innerHeight}`;
}
/** On the server there is no screen: a common desktop size stands in until the page hydrates. */
const SERVER_VIEWPORT = "1440x900";
function subscribeToResize(onChange: () => void): () => void {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

/**
 * The globe rises from the bottom edge to sit behind the intro text, a step for each word. Its
 * position is worked out from the screen height (not from its own size), so it is always in view
 * at the right place whatever size it is drawn at. The rise is a CSS transition of transform, run by
 * the compositor, so it stays smooth while the page's scripts are busy.
 */
export default function BackgroundCircle({ wordIndex, totalWords, lite = false }: BackgroundCircleProps) {
  const viewport = useSyncExternalStore(subscribeToResize, readViewport, () => SERVER_VIEWPORT);
  const [width, height] = viewport.split("x").map(Number);
  const size = Math.min(MAX_SIZE_PX, Math.max(MIN_SIZE_PX, Math.min(width, height) * SIZE_VMIN));

  // the last word is the end point
  const progress = Math.min(wordIndex / Math.max(totalWords - 1, 1), 1);
  const startTop = height * (1 - PEEK);
  const restTop = height * REST_CENTER - size / 2;
  const top = startTop + (restTop - startTop) * progress;

  return (
    <div
      className="pointer-events-none absolute left-1/2 top-0 z-10 motion-reduce:!transition-none"
      style={{
        width: size,
        height: size,
        marginLeft: -size / 2,
        transform: `translate3d(0, ${top}px, 0)`,
        transition: `transform ${RISE_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`,
        willChange: "transform",
      }}
    >
      <RotatingEarth className="h-full w-full" lite={lite} />
    </div>
  );
}
