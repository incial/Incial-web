"use client";

import { motion, useReducedMotion } from "framer-motion";
import GlassTorus from "@/components/ui/GlassTorus";

interface FlowingGlassProps {
  /** Which edge of the page the ring is cut by. */
  side: "left" | "right";
  /** Position and width classes (the ring's box is square). */
  className: string;
  /** Glass discs in the ring. */
  bladeCount?: number;
  /** Delay before the glow starts to breathe, so two rings never pulse in step. */
  glowDelay?: number;
  /** Shows more of the ring, so it reaches across into the page as a wide, horizontal sweep. */
  wide?: boolean;
}

/** How fast the discs flow round the ring (1 = the torus's own pace). */
const FLOW_SPEED = 1.6;
/** Seconds for the glow to brighten and dim once. */
const GLOW_SECONDS = 6;

/**
 * Live glass for the sides of the products section: the WebGL glass torus, held in place while its
 * glass discs flow round it, lit from behind by a soft blue glow that breathes. Mostly past the page
 * edge so only its curve shows (or, wide, most of it). Purely decorative; still for reduced motion.
 */
export default function FlowingGlass({ side, className, bladeCount = 40, glowDelay = 0, wide = false }: FlowingGlassProps) {
  const reduced = Boolean(useReducedMotion());
  // how much sits past the edge: most of it, or (wide) only a third, so it reaches into the page
  const hidden = wide
    ? side === "right" ? "translate-x-[32%]" : "-translate-x-[32%]"
    : side === "right" ? "translate-x-[55%]" : "-translate-x-[55%]";
  const edge = `${side === "right" ? "right-0" : "left-0"} ${hidden}`;

  return (
    <div aria-hidden className={`pointer-events-none absolute aspect-square ${edge} ${className}`}>
      {/* the glow the glass sits in */}
      <motion.div
        className="absolute inset-[12%] rounded-full bg-[radial-gradient(closest-side,rgba(56,140,255,0.38)_0%,rgba(56,140,255,0.14)_55%,transparent_100%)] blur-2xl"
        animate={reduced ? undefined : { opacity: [0.55, 1, 0.55] }}
        transition={{ duration: GLOW_SECONDS, ease: "easeInOut", repeat: Infinity, delay: glowDelay }}
      />
      {/* the ring stays put: only its glass flows */}
      <div className="relative h-full w-full">
        <GlassTorus bladeCount={bladeCount} speed={FLOW_SPEED} interactive={false} still={reduced} className="h-full w-full" />
      </div>
    </div>
  );
}
