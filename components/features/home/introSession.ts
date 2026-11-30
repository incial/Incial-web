"use client";

import { useEffect, useSyncExternalStore } from "react";

/**
 * Set once the home opening (the greetings, then the globe intro) has started revealing the page in
 * this browser tab. One flag for both, so they always play or skip together. The inline script in
 * app/layout.tsx reads the same key to hide the greetings before the page's scripts load.
 */
const SESSION_KEY = "home-intro-seen";

/** Whether this visit to the home page found the intro already seen; read once per visit. */
let seenThisVisit: boolean | null = null;

const noopSubscribe = () => () => {};
const readServer = () => false;

/**
 * Reads the session flag once when the home page first renders in the browser and keeps that answer
 * for the rest of the visit, so marking the intro as seen part-way through does not cut it short.
 */
function readSeen(): boolean {
  if (seenThisVisit !== null) return seenThisVisit;
  try {
    seenThisVisit = sessionStorage.getItem(SESSION_KEY) === "true";
  } catch {
    // storage blocked (private mode, strict settings): play the intro, as on a first visit
    seenThisVisit = false;
  }
  return seenThisVisit;
}

/**
 * Whether the globe intro was already played in this browser session (false on the server and
 * while hydrating). Returning to the home page in the same session then goes straight to the page.
 */
export function useIntroSeen(): boolean {
  const seen = useSyncExternalStore(noopSubscribe, readSeen, readServer);
  // forget this visit's answer when the home page unmounts, so the next visit reads it afresh
  useEffect(
    () => () => {
      seenThisVisit = null;
    },
    [],
  );
  return seen;
}

/** Records that the intro has played, so later visits in this session skip it. */
export function markIntroSeen(): void {
  try {
    sessionStorage.setItem(SESSION_KEY, "true");
  } catch {
    // storage blocked: the intro simply plays again next time
  }
}
