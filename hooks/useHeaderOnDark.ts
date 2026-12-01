"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";

/** Where the header sits: the section showing under this line decides its ink. */
const HEADER_LINE_PX = 40;

/** While the page scrolls, the header checks its tone at most this often (ms). */
const SCROLL_CHECK_MS = 100;

/**
 * Below this share of the screen's width an element is a detail (a card, an avatar, a picture)
 * rather than the section's surface, and does not decide the header's ink.
 */
const MIN_SURFACE_SHARE = 0.4;

/**
 * True when the section actually visible under the header is a dark one: marked
 * `data-tone="dark"` (or `"light"`), or, where nothing is marked, a dark solid background colour on
 * an element wide enough to be the section's surface. It looks at what is painted at that spot, not
 * at document order, so a section sliding up over a pinned one (or any overlap) is read correctly.
 * The header and anything inside it are skipped. Three points across the width each give a verdict
 * and the majority wins, so one dark picture under the middle does not turn the header white.
 */
function isDarkUnderHeader(): boolean {
  const minWidth = window.innerWidth * MIN_SURFACE_SHARE;
  let dark = 0;
  let light = 0;
  for (const share of [0.25, 0.5, 0.75]) {
    const verdict = toneAt(Math.round(window.innerWidth * share), minWidth);
    if (verdict === true) dark += 1;
    else if (verdict === false) light += 1;
  }
  return dark > light;
}

/** The tone at one point under the header: true dark, false light, null when nothing says. */
function toneAt(x: number, minWidth: number): boolean | null {
  for (const element of document.elementsFromPoint(x, HEADER_LINE_PX)) {
    if (element.closest("header, nav, [data-site-header]")) continue;
    const toned = element.closest<HTMLElement>("[data-tone]");
    if (toned) return toned.dataset.tone === "dark";
    if (element.getBoundingClientRect().width < minWidth) continue;
    // unmarked: go by the colour actually painted there
    const dark = isDarkBackground(element);
    if (dark !== null) return dark;
  }
  return null;
}

/** Below this relative luminance (0 black .. 1 white) a background counts as dark. */
const DARK_LUMINANCE = 0.4;

/**
 * Whether the element's own solid background is dark, or null when it paints none (transparent or
 * nearly so), so the caller looks at what lies beneath it instead. Reads rgb() and the oklab() /
 * oklch() colours Tailwind produces for translucent shades.
 */
function isDarkBackground(element: Element): boolean | null {
  const colour = getComputedStyle(element).backgroundColor;
  const numbers = colour.match(/-?[\d.]+%?/g);
  if (!numbers) return null;
  const value = (raw: string) => (raw.endsWith("%") ? parseFloat(raw) / 100 : Number(raw));
  if (colour.startsWith("oklab") || colour.startsWith("oklch")) {
    const lightness = value(numbers[0]);
    const alpha = numbers.length > 3 ? value(numbers[3]) : 1;
    if (alpha < 0.5) return null;
    // OK lightness is close to the cube root of luminance
    return lightness ** 3 < DARK_LUMINANCE;
  }
  const [r, g, b, alpha = 1] = numbers.map(value);
  if (alpha < 0.5) return null;
  const channel = (component: number) => {
    const c = component / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b) < DARK_LUMINANCE;
}

/**
 * Whether the header should draw in white ink: true while a dark section (`data-tone="dark"`) shows
 * under it, false over light ones. Checked on load, as the page scrolls, and on resize.
 */
export function useHeaderOnDark(): boolean {
  const [onDark, setOnDark] = useState(false);
  const { scrollY } = useScroll();
  // the tone only changes when a new section reaches the header, so while scrolling it is checked
  // about ten times a second (each check asks the browser for layout and styles mid-scroll, which
  // done on every frame made scrolling stutter), plus once more when the scroll settles
  const throttle = useRef<{ timer: number; last: number }>({ timer: 0, last: 0 });
  useMotionValueEvent(scrollY, "change", () => {
    const state = throttle.current;
    const now = performance.now();
    window.clearTimeout(state.timer);
    if (now - state.last >= SCROLL_CHECK_MS) {
      state.last = now;
      setOnDark(isDarkUnderHeader());
    }
    state.timer = window.setTimeout(() => {
      state.last = performance.now();
      setOnDark(isDarkUnderHeader());
    }, SCROLL_CHECK_MS);
  });
  useEffect(() => () => window.clearTimeout(throttle.current.timer), []);

  useEffect(() => {
    const check = () => setOnDark(isDarkUnderHeader());
    // after the first paint (and once more when late content has laid out)
    const frame = requestAnimationFrame(check);
    const timer = window.setTimeout(check, 600);
    window.addEventListener("resize", check);
    // and whenever content comes or goes without a scroll: an overlay such as the home page's black
    // intro covers the page on first load, and the header must turn dark again once it is removed
    let pending = 0;
    const observer = new MutationObserver(() => {
      if (!pending) {
        pending = requestAnimationFrame(() => {
          pending = 0;
          check();
        });
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(pending);
      window.clearTimeout(timer);
      window.removeEventListener("resize", check);
      observer.disconnect();
    };
  }, []);

  return onDark;
}
