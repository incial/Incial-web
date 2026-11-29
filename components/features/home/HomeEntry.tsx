"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { greetings } from "@/lib/constants";
import GreetingsOverlay from "@/components/sections/GreetingsOverlay";

// Rendered on the server too, so search engines read the whole page; visitors still see it open on
// black, because the greetings overlay covers it until the intro starts.
import HomePage from "@/components/features/home/HomePage";
import { useLandingHash } from "@/components/features/home/landingHash";

const GREETING_STEP_MS = 500;
const SESSION_KEY = "initial-load-done";

const noopSubscribe = () => () => {};
const getSessionSnapshot = () => Boolean(sessionStorage.getItem(SESSION_KEY));
const getServerSnapshot = () => false;

/** The home page in the browser: the greetings once per session, then the page with its intro. */
export default function HomeEntry() {
  const sessionDone = useSyncExternalStore(noopSubscribe, getSessionSnapshot, getServerSnapshot);
  const [completed, setCompleted] = useState(false);
  const [greetingIndex, setGreetingIndex] = useState(0);
  // arriving at a section (/#contact, from the menu on another page) goes straight there: no greetings
  const landingHash = useLandingHash();
  const isReady = sessionDone || completed || Boolean(landingHash);

  /* ── Greeting preloader ("Hello" in many languages, on black): once per session ── */
  useEffect(() => {
    if (isReady) return;

    const isLastGreeting = greetingIndex >= greetings.length - 1;
    const timer = setTimeout(() => {
      if (isLastGreeting) {
        sessionStorage.setItem(SESSION_KEY, "true");
        setCompleted(true);
      } else {
        setGreetingIndex((index) => index + 1);
      }
    }, GREETING_STEP_MS);

    return () => clearTimeout(timer);
  }, [greetingIndex, isReady]);

  // The page mounts behind the greetings (their overlay is drawn last, so it covers it); the intro
  // starts when they end.
  return (
    <>
      <HomePage active={isReady} />
      {!isReady && <GreetingsOverlay greetingIndex={greetingIndex} />}
    </>
  );
}
