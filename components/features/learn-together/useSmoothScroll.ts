"use client";

import { useEffect, useRef, type MutableRefObject, type RefObject } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/** How long the page's size must stay still before Lenis and ScrollTrigger measure it again. */
const REMEASURE_DELAY_MS = 120;

/**
 * Smooth, inertial page scrolling with Lenis, driven by GSAP's ticker so every ScrollTrigger
 * animation reads the exact same (smoothed) scroll position as the page. Returns a ref to the
 * Lenis instance (null when the user prefers reduced motion).
 *
 * `contentRef` is the page's own content box. Lenis only notices size changes of the root element,
 * which stays one screen tall here (`h-full`), so sections that arrive after it starts (the
 * admin-edited ones load later) would leave its scroll limit short and scrolling would stop part
 * way down. Watching the content box re-measures Lenis and ScrollTrigger whenever the page grows
 * or shrinks.
 */
export function useSmoothScroll(contentRef?: RefObject<HTMLElement | null>): MutableRefObject<Lenis | null> {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // lerp: each frame closes a share of the gap, so the page follows the wheel and settles soon
    // after it stops (the same feel as the home page)
    const lenis = new Lenis({ lerp: 0.12, smoothWheel: true, autoRaf: false });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // re-measure once the content box has stopped changing size (sections loading, images settling)
    let timer = 0;
    const remeasure = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        lenis.resize();
        ScrollTrigger.refresh();
      }, REMEASURE_DELAY_MS);
    };
    const content = contentRef?.current;
    const observer = content ? new ResizeObserver(remeasure) : null;
    if (content && observer) observer.observe(content);

    return () => {
      observer?.disconnect();
      window.clearTimeout(timer);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [contentRef]);

  return lenisRef;
}
