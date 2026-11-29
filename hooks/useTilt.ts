"use client";

import { useCallback, type PointerEvent } from "react";

/** The steepest tilt, in degrees, when the pointer reaches a card's edge. */
const MAX_TILT_DEG = 4;

function canTilt(event: PointerEvent<HTMLElement>): boolean {
  return event.pointerType === "mouse" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Pointer handlers that tilt a card gently toward a hovering mouse pointer and level it when the
 * pointer leaves. The tilt is written straight to the element's style (no re-render) through the
 * separate `rotate` property, so it never fights a `transform` set elsewhere. Pair the element with
 * a `transition-[rotate]` class so the tilt eases in and out.
 */
export function useTilt() {
  const onPointerMove = useCallback((event: PointerEvent<HTMLElement>) => {
    if (!canTilt(event)) return;
    const node = event.currentTarget;
    const rect = node.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    // tip the card on the axis across the pointer's offset: right of centre leans right, top leans back
    const angle = Math.hypot(px, py) * 2 * MAX_TILT_DEG;
    node.style.rotate = `${-py} ${px} 0 ${angle.toFixed(2)}deg`;
  }, []);

  const onPointerLeave = useCallback((event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.rotate = "";
  }, []);

  return { onPointerMove, onPointerLeave };
}
