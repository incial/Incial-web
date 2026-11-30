"use client";

import { fetchCachedStaticJson } from "./publicCache";

export type MapDot = [number, number];

const LAND_DOTS_URL = "/data/land-dots.json";

/** Precomputed land dots shipped with the site, cached across page loads. */
export function loadLandDots(): Promise<MapDot[]> {
  return fetchCachedStaticJson<MapDot[]>(LAND_DOTS_URL).catch(() => []);
}
