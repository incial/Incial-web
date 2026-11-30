"use client";

import { useCallback, useState } from "react";
import GreetingsOverlay from "@/components/sections/GreetingsOverlay";

// Rendered on the server too, so search engines read the whole page; visitors still see it open on
// black, because the greetings overlay covers it until the intro starts.
import HomePage from "@/components/features/home/HomePage";
import { useIntroSeen } from "@/components/features/home/introSession";
import { useLandingHash } from "@/components/features/home/landingHash";

/**
 * The home page in the browser: the greetings ("Hello" in many languages, on black), then the page
 * with its globe intro. Both belong to one opening, played once per browser tab: they share the
 * intro's session flag (set as the intro sweeps away), so a reload either plays them both or skips
 * them both, and the intro never shows without the greetings before it.
 */
export default function HomeEntry() {
  const introSeen = useIntroSeen();
  const [completed, setCompleted] = useState(false);
  // arriving at a section (/#contact, from the menu on another page) goes straight there: no greetings
  const landingHash = useLandingHash();
  const isReady = introSeen || completed || Boolean(landingHash);

  const finishGreetings = useCallback(() => setCompleted(true), []);

  // The page mounts behind the greetings (their overlay is drawn last, so it covers it); the intro
  // starts when they end.
  return (
    <>
      <HomePage active={isReady} />
      {!isReady && <GreetingsOverlay onDone={finishGreetings} />}
    </>
  );
}
