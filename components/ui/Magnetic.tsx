"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

/** How far the content follows the pointer, as a share of the pointer's offset from its centre. */
const PULL = 0.22;
/** The furthest the content may drift, in pixels. */
const MAX_PX = 10;
const SPRING = { stiffness: 260, damping: 18, mass: 0.4 } as const;

const clamp = (value: number) => Math.max(-MAX_PX, Math.min(MAX_PX, value));

/**
 * Wraps a button (or link) so it leans gently toward a mouse pointer hovering over it and springs
 * back when the pointer leaves. Touch pointers and reduced-motion users get it still.
 */
export default function Magnetic({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = Boolean(useReducedMotion());
  const x = useSpring(useMotionValue(0), SPRING);
  const y = useSpring(useMotionValue(0), SPRING);

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const node = ref.current;
    if (reduced || !node || event.pointerType !== "mouse") return;
    const rect = node.getBoundingClientRect();
    x.set(clamp((event.clientX - (rect.left + rect.width / 2)) * PULL));
    y.set(clamp((event.clientY - (rect.top + rect.height / 2)) * PULL));
  };
  const onPointerLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div ref={ref} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave} style={{ x, y }} className={`inline-block ${className}`}>
      {children}
    </motion.div>
  );
}
