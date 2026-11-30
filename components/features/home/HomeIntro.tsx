"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { rotatingWords } from "@/lib/constants";
import BackgroundCircle from "./BackgroundCircle";
import RotatingText from "./RotatingText";

/** The globe part (the three words, then the sweep) takes about 1.5 s in all. */
const WORD_INTERVAL_MS = 330;
/** "Beyond." holds a little longer, so the globe finishes rising and is seen. */
const LAST_WORD_HOLD_MS = 420;
/** After a gesture jumps to the last word, how long before another gesture may end the intro. */
const LAST_WORD_MIN_MS = 250;
/** How long the black takes to sweep away (ms). */
const EXIT_MS = 450;
/** How long the words take to lift away as the sweep starts (ms). */
const TEXT_EXIT_MS = 300;
/** How long the words take to fade in once the greetings end (well inside the first word's turn). */
const TEXT_ENTER_MS = 200;
const EXIT_EASE = "cubic-bezier(0.65, 0, 0.35, 1)";

/** Phones and touch tablets draw a lighter globe (fewer dots, fewer frames). */
const COMPACT_QUERY = "(max-width: 768px), (pointer: coarse)";
function subscribeToCompact(onChange: () => void): () => void {
  const query = window.matchMedia(COMPACT_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const readCompact = () => window.matchMedia(COMPACT_QUERY).matches;
const readCompactOnServer = () => false;

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeToReduced(onChange: () => void): () => void {
  const query = window.matchMedia(REDUCED_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const readReduced = () => window.matchMedia(REDUCED_QUERY).matches;
const readReducedOnServer = () => false;

/** A CSS transform transition for the sweep, or none for reduced motion. */
function sweep(ms: number, reduced: boolean, properties = "transform"): string {
  return reduced ? "none" : properties.split(",").map((property) => `${property.trim()} ${ms}ms ${EXIT_EASE}`).join(", ");
}

interface HomeIntroProps {
  /** Called as the black starts to sweep away (the page below can begin its own entrance). */
  onLeave: () => void;
  /** Called once the black is gone. */
  onDone: () => void;
  /** False while the greetings still play: the words wait. */
  start: boolean;
}

/**
 * The opening, on plain black: "We build Brand / Business / Beyond.", with the globe rising behind
 * the words. Then the black panel slides up and away, its curved bottom edge showing the page
 * beneath. Every movement here (the words, the globe's rise, the sweep) is a CSS transition of
 * transform or opacity, and the globe is drawn in a worker, so the browser plays it all off the main
 * thread: it stays smooth while the page below is still loading. With reduced motion it simply
 * goes. A scroll, swipe or key press jumps to the last word with the globe; another, once the globe
 * is up, starts the sweep. While it plays the page cannot scroll. It covers the page from the first frame.
 */
export default function HomeIntro({ onLeave, onDone, start }: HomeIntroProps) {
  const [wordIndex, setWordIndex] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const lastWordAtRef = useRef(0);
  const lastIndex = rotatingWords.length - 1;
  const isLast = wordIndex >= lastIndex;
  const compact = useSyncExternalStore(subscribeToCompact, readCompact, readCompactOnServer);
  const reduced = useSyncExternalStore(subscribeToReduced, readReduced, readReducedOnServer);

  const leave = useCallback(() => setLeaving(true), []);

  // remember when the last word arrived, so a gesture cannot end the intro before the globe is up
  useEffect(() => {
    if (isLast) lastWordAtRef.current = performance.now();
  }, [isLast]);

  // the words advance on their own (once the greetings are over), then the sweep begins
  useEffect(() => {
    if (leaving || !start) return;
    const timer = window.setTimeout(() => (isLast ? leave() : setWordIndex((index) => index + 1)), isLast ? LAST_WORD_HOLD_MS : WORD_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [wordIndex, isLast, leaving, leave, start]);

  // a gesture jumps to the last word; another, once the globe has risen, starts the sweep
  useEffect(() => {
    if (!start || leaving) return;
    const onGesture = () => {
      if (!isLast) setWordIndex(lastIndex);
      else if (performance.now() - lastWordAtRef.current > LAST_WORD_MIN_MS) leave();
    };
    window.addEventListener("wheel", onGesture, { passive: true });
    window.addEventListener("touchstart", onGesture, { passive: true });
    window.addEventListener("keydown", onGesture);
    return () => {
      window.removeEventListener("wheel", onGesture);
      window.removeEventListener("touchstart", onGesture);
      window.removeEventListener("keydown", onGesture);
    };
  }, [start, leaving, isLast, lastIndex, leave]);

  // the page is held still until the intro is gone
  useEffect(() => {
    const root = document.documentElement;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = "";
    };
  }, []);

  // the sweep: the transition runs on its own; this only lets the page go once it is over
  useEffect(() => {
    if (!leaving) return;
    onLeave();
    const timer = window.setTimeout(() => {
      document.documentElement.style.overflow = "";
      onDone();
    }, reduced ? 0 : EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [leaving, onLeave, onDone, reduced]);

  return (
    <div
      className="fixed inset-x-0 top-0 z-[60] h-[118dvh] overflow-hidden rounded-b-[50%_18dvh] bg-black text-white"
      // the panel slides up as a whole (a transform the compositor moves without repainting); it is
      // taller than the screen, its curved bottom edge hidden below it until the slide begins
      style={{ transform: leaving ? "translate3d(0, -100%, 0)" : "translate3d(0, 0, 0)", transition: sweep(EXIT_MS, reduced), willChange: "transform" }}
    >
      {/* the words, globe and arrow sit on the screen-sized top part of the panel */}
      <div className="relative h-dvh w-full">
        <div
          className="absolute inset-0 z-20 flex items-center justify-center"
          // hidden under the greetings; in once they end, lifting away as the sweep starts
          style={{
            opacity: start && !leaving ? 1 : 0,
            transform: leaving ? "translate3d(0, -60px, 0)" : "translate3d(0, 0, 0)",
            transition: reduced ? "none" : leaving ? sweep(TEXT_EXIT_MS, false, "opacity, transform") : `opacity ${TEXT_ENTER_MS}ms ease-out`,
          }}
        >
          <div aria-hidden>
            <RotatingText wordIndex={wordIndex} words={rotatingWords} />
          </div>
        </div>
        <div
          className="absolute inset-0"
          style={{ transform: leaving ? "translate3d(0, -18%, 0)" : "translate3d(0, 0, 0)", transition: sweep(EXIT_MS, reduced) }}
        >
          <div aria-hidden className="absolute inset-0">
            <BackgroundCircle wordIndex={start ? wordIndex : 0} totalWords={rotatingWords.length} lite={compact} />
          </div>
        </div>
        {/* skips the rest of the intro: the black sweeps away and the page shows */}
        {start && (
          <button
            type="button"
            onClick={leave}
            onTouchStart={(event) => event.stopPropagation()}
            aria-label="Skip intro"
            disabled={leaving}
            className={`intro-skip absolute bottom-[clamp(1.5rem,5dvh,3rem)] left-1/2 z-30 flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-[opacity,border-color,background-color] duration-300 hover:border-white/60 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
              leaving ? "opacity-0" : ""
            }`}
          >
            <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5 motion-safe:animate-bounce" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M6 13l6 6 6-6" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
