"use client";

import type { RefObject } from "react";
import { useScroll, useTransform, type MotionValue } from "framer-motion";

/** The curve's full depth: as on the home hero, capped by the width so phones get a gentle bow. */
const MAX_DVH = 14;
const MAX_VW = 16;
/** How much of the scroll past the edge it takes for the curve to reach its full depth. */
const RAMP = 0.35;

/**
 * The home hero's rounded bottom edge, for any light section above a dark one: as the section's
 * end scrolls up, its bottom rounds into a wide ellipse. Returns a CSS length to set as a custom
 * property and use in `border-bottom-left/right-radius: 50% var(--curve)`. Give the dark section
 * below a matching negative top margin, `-mt-[min(14dvh,16vw)]`, so it shows through the corners.
 */
export function useCurvedEdge(ref: RefObject<HTMLElement | null>): MotionValue<string> {
  const { scrollYProgress } = useScroll({ target: ref, offset: ["end end", "end start"] });
  return useTransform(scrollYProgress, (progress) => {
    const amount = Math.min(1, Math.max(0, progress / RAMP));
    return `min(${MAX_DVH * amount}dvh, ${MAX_VW * amount}vw)`;
  });
}
