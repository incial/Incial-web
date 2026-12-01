"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";

/** The deepest the curve gets: as on the hero, capped by the width so narrow phones get a gentle curve. */
const CURVE_DEPTH = "min(14svh, 16vw)";
/** The curve is fully formed once this much of its scroll range has passed. */
const FULL_AT = 0.35;

interface ScrollCurveBackgroundProps {
  /** Scroll progress (0 to 1) as the section's end leaves the screen. */
  progress: MotionValue<number>;
  /** Tailwind background class for the surface, e.g. "bg-white". */
  colorClass: string;
}

/**
 * A section's background whose bottom edge rounds into a wide convex curve as it scrolls away. The
 * same shape as animating `border-bottom-*-radius`, but drawn by three layers that only ever change
 * their `transform`, so the browser moves them on the compositor instead of repainting the whole
 * (tall) surface on every scroll frame, which stuttered on phones:
 * - the body, fixed, down to where the deepest curve starts;
 * - a filler band below it, shrinking from the top as the curve deepens;
 * - a half ellipse at the very bottom, growing from the bottom (scaled, it is exactly the rounded
 *   corners the radius would have drawn).
 * Place it first inside a `relative isolate` container; it sits behind that container's content.
 */
export default function ScrollCurveBackground({ progress, colorClass }: ScrollCurveBackgroundProps) {
  const amount = useTransform(progress, (value) => Math.min(1, Math.max(0, value / FULL_AT)));
  const fillerScale = useTransform(amount, (value) => 1 - value);
  // a 1px overlap hides the hairline seam between the filler and the ellipse while both are scaled
  const fillerShift = useTransform(amount, (value) => (value > 0 && value < 1 ? 1 : 0));

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      {/* runs 3px into the filler, so the shifted, scaled filler never leaves a seam against it */}
      <div className={`absolute inset-x-0 top-0 ${colorClass}`} style={{ bottom: `calc(${CURVE_DEPTH} - 3px)` }} />
      <motion.div
        className={`absolute inset-x-0 origin-top ${colorClass}`}
        style={{ top: `calc(100% - ${CURVE_DEPTH})`, height: CURVE_DEPTH, scaleY: fillerScale, y: fillerShift }}
      />
      <motion.div
        className={`absolute inset-x-0 bottom-0 origin-bottom [border-radius:0_0_50%_50%/0_0_100%_100%] ${colorClass}`}
        style={{ height: CURVE_DEPTH, scaleY: amount }}
      />
    </div>
  );
}
