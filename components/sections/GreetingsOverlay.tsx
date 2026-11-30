"use client";

import { useEffect, useRef } from "react";
import { greetings } from "@/lib/constants";

/** How long each greeting shows, fading in and out (ms). */
const GREETING_STEP_MS = 440;
/** How long the whole sequence runs (ms); the fallback when the browser cannot report its end. */
const GREETINGS_TOTAL_MS = greetings.length * GREETING_STEP_MS;

/**
 * "Hello" in each language in turn, on black. The whole sequence is one CSS animation per word,
 * staggered by GREETING_STEP_MS, so it starts with the first paint (before the page's scripts have
 * loaded) and the browser plays it on its own compositor thread: it stays smooth and on time while
 * the page behind it is still loading. `onDone` runs when the last word has faded out.
 */
export default function GreetingsOverlay({ onDone }: { onDone: () => void }) {
  const lastRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      onDone();
    };
    // the animation began with the first paint: wait for its real end, not a timer from now
    const animation = lastRef.current?.getAnimations?.()[0];
    const fallback = window.setTimeout(finish, GREETINGS_TOTAL_MS + 300);
    animation?.finished.then(finish, finish);
    return () => {
      finished = true;
      window.clearTimeout(fallback);
    };
  }, [onDone]);

  return (
    <div
      aria-hidden
      className="greetings-preloader fixed inset-0 z-[70] grid place-items-center bg-black"
      style={{ ["--greeting-step" as string]: `${GREETING_STEP_MS}ms` }}
    >
      {greetings.map((greeting, index) => (
        <span
          key={greeting.lang}
          ref={index === greetings.length - 1 ? lastRef : undefined}
          lang={greeting.lang}
          className="greeting-word max-w-[92vw] text-2xl font-semibold text-white [grid-area:1/1] sm:text-4xl md:text-5xl"
          style={{ animationDelay: `${index * GREETING_STEP_MS}ms` }}
        >
          {greeting.text}
        </span>
      ))}
    </div>
  );
}
