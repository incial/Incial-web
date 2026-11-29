"use client";

import { useEffect, useSyncExternalStore } from "react";

const HOME_PATH = "/";

/** The section the current visit to the home page arrived at ("contact" for /#contact), or null before it is known. */
let landingHash: string | null = null;

const noopSubscribe = () => () => {};
const readServerHash = () => "";

/**
 * Reads the hash once the address is the home page's, then keeps it for the rest of the visit, so
 * later in-page menu jumps (which change the hash) do not count as a new landing. Following a link
 * from another page renders the home page before the router has updated the address; until then
 * this returns "" without keeping it, and React reads it again once the navigation has committed.
 */
function readLandingHash(): string {
  if (landingHash !== null) return landingHash;
  if (window.location.pathname !== HOME_PATH) return "";
  landingHash = window.location.hash.replace("#", "");
  return landingHash;
}

/**
 * The section the visitor landed on for this visit to the home page ("" when none, and while the
 * page is rendered on the server or hydrating). Call `useResetLandingHashOnLeave` once in the page
 * so the next visit (for example from the menu on another page) reads the address afresh.
 */
export function useLandingHash(): string {
  return useSyncExternalStore(noopSubscribe, readLandingHash, readServerHash);
}

/** Forgets the landing hash when the home page unmounts, so each visit starts fresh. */
export function useResetLandingHashOnLeave(): void {
  useEffect(
    () => () => {
      landingHash = null;
    },
    [],
  );
}
