"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import Image from "@/components/ui/SiteImage";
import { AnimatePresence, animate, motion, useReducedMotion } from "framer-motion";
import LiquidSeamWave from "./LiquidSeamWave";
import { GridFrameAround } from "@/components/ui/GridFrame";
import type { HomePhoto } from "@/lib/dataLoader";
import { useHomeContent } from "@/lib/useSiteContent";

/** How far below the screen the letter reveal starts, as a share of the screen height (1 = at its edge). */
const REVEAL_AHEAD = 1.35;
/**
 * How much extra scrolling the section holds on screen for (a CSS length per breakpoint): half a
 * screen on wider screens, less on phones, where a long pause on one heading reads as blank space.
 */
const HOLD_CLASS = "[--hold:20svh] md:[--hold:50svh]";
/** How long the glide onto the section takes when a quick flick is caught, in seconds. */
const CATCH_S = 0.55;

/** Within this many pixels the phone lettering already fits, so a re-measure leaves it alone. */
const FIT_TOLERANCE_PX = 0.5;

/**
 * Sizes the phone lettering so its widest phrase spans exactly the width of the photo bands (the
 * block's own width): every size in the block is in em, so the bands, gaps and logo chip follow and
 * the text and pictures stay in proportion. Re-measures when the width changes and once the web font
 * has loaded; does nothing while the block is hidden (wider screens).
 */
function useFitWidestLine(ref: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const fit = () => {
      const width = box.clientWidth;
      const lines = Array.from(box.querySelectorAll<HTMLElement>("[data-fit-line]"));
      const widest = Math.max(0, ...lines.map((line) => line.scrollWidth));
      if (!width || !widest) return;
      const current = parseFloat(getComputedStyle(box).fontSize);
      const next = (current * width) / widest;
      if (Math.abs(next - current) > FIT_TOLERANCE_PX) box.style.fontSize = `${next}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    void document.fonts?.ready.then(fit);
    return () => observer.disconnect();
  }, [ref]);
}

/** The phone layout's four phrases, each with its place in the reveal sequence. */
const PHONE_LINES = [
  { text: "Branding,", start: "line1TextStart", trigger: "box1Trigger" },
  { text: "Technology &", start: "line2TextStart", trigger: "box2Trigger" },
  { text: "Experiences", start: "line3TextStart", trigger: "box3Trigger" },
  { text: "That Scale.", start: "line4TextStart", trigger: "box4Trigger" },
] as const;

const SLIDE_EASE = [0.76, 0, 0.24, 1] as const;
const ICON_SPRING = { type: "spring", stiffness: 480, damping: 18, mass: 0.45 } as const;
/**
 * One step of the reveal (a letter, or a beat before a photo or the logo), in milliseconds. The
 * whole sequence is scheduled at once when the section comes into view: each letter is a CSS
 * animation with its own delay, and the photos and logo spring in on their own delays, so nothing
 * re-renders while it plays.
 */
const STEP_MS = 8;
/** A step's delay in seconds, for the framer-motion springs. */
const stepDelay = (step: number) => (step * STEP_MS) / 1000;
const MIN_SWITCH_MS = 1200;
const MAX_SWITCH_MS = 1900;

/** Sequential reading-order offsets across all four lines (letters + photo boxes + logo badge). */
const STEP = {
  line1TextStart: 0, // "Branding," (9 chars: 0..8)
  box1Trigger: 9, // 2 beats (9..10)
  box2Trigger: 11, // 2 beats (11..12)
  line2TextStart: 13, // "Technology &" (12 chars: 13..24)
  line3TextStart: 25, // "Experiences" (11 chars: 25..35)
  box3Trigger: 36, // 2 beats (36..37)
  box4Trigger: 38, // 2 beats (38..39)
  line4TextStart: 40, // "That Scale." (11 chars: 40..50)
  logoTrigger: 51, // 2 beats (51..52)
  total: 53,
} as const;

/**
 * Renders a text phrase letter by letter; once the section is in view each character pops in with a
 * small overshoot, one step after the one before it (`.letter-pop` in globals.css). The browser runs
 * these as CSS animations, so they stay smooth on phones.
 */
function LetterRun({
  text,
  startIndex,
  active,
  reduced,
}: {
  text: string;
  startIndex: number;
  active: boolean;
  reduced: boolean;
}) {
  return (
    <>
      {Array.from(text).map((char, offset) => {
        if (char === " ") {
          return (
            <span key={offset} className="inline-block whitespace-pre">
              {" "}
            </span>
          );
        }
        return (
          <span
            key={offset}
            data-on={active || undefined}
            style={reduced ? undefined : { animationDelay: `${(startIndex + offset) * STEP_MS}ms` }}
            className={`inline-block origin-bottom ${reduced ? "" : "letter-pop"}`}
          >
            {char}
          </span>
        );
      })}
    </>
  );
}

interface EditorialPhotoFrameProps {
  initialIndex: number;
  minWidthClass: string;
  lit: boolean;
  /** Seconds after `lit` turns on before the frame springs in (its place in the reveal). */
  delay?: number;
  reduced: boolean;
  tilt?: number;
  /** The photos it rotates through (edited at /admin/home). */
  photos: readonly HomePhoto[];
  /** The frame's height and corners; by default a box as tall as the lettering, inline with it. */
  boxClass?: string;
}

/**
 * Borderless rounded photography container aligned to the imaginary bounding rectangle.
 * Springs into view when reached and randomly slides in a new photo every 1.2–1.9s.
 */
function EditorialPhotoFrame({
  initialIndex,
  minWidthClass,
  lit,
  delay = 0,
  reduced,
  tilt = -2,
  photos,
  boxClass = "h-[0.82em] rounded-[0.07em]",
}: EditorialPhotoFrameProps) {
  const frameRef = useRef<HTMLSpanElement>(null);
  const [photoIndex, setPhotoIndex] = useState(() => initialIndex % photos.length);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = frameRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin: "100px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || !isVisible || !lit) return;
    let timerId = 0;

    const scheduleNext = () => {
      const delay = MIN_SWITCH_MS + Math.random() * (MAX_SWITCH_MS - MIN_SWITCH_MS);
      timerId = window.setTimeout(() => {
        setPhotoIndex((current) => {
          let next = Math.floor(Math.random() * photos.length);
          if (next === current) {
            next = (current + 1 + Math.floor(Math.random() * (photos.length - 1))) % photos.length;
          }
          return next;
        });
        scheduleNext();
      }, delay);
    };

    scheduleNext();
    return () => window.clearTimeout(timerId);
  }, [isVisible, lit, reduced, photos.length]);

  // the list can change when the saved photos arrive, so the index is kept inside it
  const current = photos[photoIndex % photos.length];
  const shown = reduced || lit;

  return (
    <motion.span
      ref={frameRef}
      aria-hidden="true"
      initial={false}
      animate={{
        opacity: shown ? 1 : 0,
        scale: shown ? 1 : 0.78,
        rotate: shown ? 0 : tilt,
      }}
      transition={reduced ? { duration: 0 } : { ...ICON_SPRING, delay: shown ? delay : 0 }}
      className={`block flex-1 will-change-transform ${minWidthClass}`}
    >
      <span className={`relative block w-full overflow-hidden bg-[#151716] shadow-[0_14px_32px_-18px_rgba(0,0,0,0.35)] ${boxClass}`}>
        <AnimatePresence initial={false}>
          <motion.span
            key={current.src}
            initial={reduced ? false : { y: "100%" }}
            animate={{ y: "0%" }}
            exit={reduced ? undefined : { y: "-100%" }}
            transition={{ duration: 0.48, ease: SLIDE_EASE }}
            className="absolute inset-0 will-change-transform"
          >
            <Image
              src={current.src}
              alt=""
              fill
              sizes="(max-width: 768px) 92vw, 420px"
              style={{ objectPosition: current.position }}
              className="object-cover grayscale contrast-[1.1]"
            />
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.span>
  );
}

/**
 * Floating circular Incial mark with a borderless charcoal core and a soft pulsing blue highlight.
 */
function LogoChip({ lit, reduced, delay = 0 }: { lit: boolean; reduced: boolean; delay?: number }) {
  const shown = reduced || lit;

  return (
    <motion.span
      aria-hidden="true"
      initial={false}
      animate={{
        opacity: shown ? 1 : 0,
        scale: shown ? 1 : 0.55,
      }}
      transition={reduced ? { duration: 0 } : { ...ICON_SPRING, delay: shown ? delay : 0 }}
      className="relative ml-[0.14em] inline-block align-middle will-change-transform"
    >
      <motion.span
        animate={reduced || !shown ? undefined : { y: [0, -5, 0] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
        className="relative block"
      >
        <motion.span
          aria-hidden="true"
          animate={
            reduced || !shown
              ? undefined
              : { scale: [1, 1.24, 1], opacity: [0.45, 0.18, 0.45] }
          }
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -inset-[0.12em] rounded-full bg-[#1463ff]/30"
        />
        <span className="relative block h-[0.62em] w-[0.62em] rounded-full bg-[#151716] shadow-[0_0.2em_0.5em_-0.2em_rgba(20,99,255,0.45)]">
          <Image
            src="/logo/Logoo-white.svg"
            alt=""
            fill
            sizes="64px"
            className="object-contain p-[0.13em]"
          />
        </span>
      </motion.span>
    </motion.span>
  );
}

/**
 * Services editorial centerpiece placed between HomeStatement and HomeServicePillars:
 * - Clean white section rising out of the black HomeStatement on a flat liquid-wave seam, and
 *   flowing straight into the light pillars section below.
 * - A sequential letter-by-letter reveal (CSS animations, scheduled at once) + random 1.2–1.9s photo cycling.
 */
export default function HomeFutureNetwork() {
  const sectionRef = useRef<HTMLElement>(null);
  const holdRef = useRef<HTMLDivElement>(null);
  const reduced = Boolean(useReducedMotion());
  const { letteringPhotos } = useHomeContent();
  const phoneLetteringRef = useRef<HTMLDivElement>(null);
  useFitWidestLine(phoneLetteringRef);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || reduced || active) return;

    const activateIfVisible = () => {
      const rect = node.getBoundingClientRect();
      // start while the section is still approaching (a third of a screen below), so even a quick
      // scroll arrives to the words already showing
      if (rect.top < window.innerHeight * REVEAL_AHEAD && rect.bottom > 0) {
        setActive(true);
        return true;
      }
      return false;
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || activateIfVisible()) {
          setActive(true);
        }
      },
      { threshold: [0, 0.05, 0.12], rootMargin: `0px 0px ${Math.round((REVEAL_AHEAD - 1) * 100)}% 0px` },
    );
    observer.observe(node);

    const onScroll = () => {
      if (activateIfVisible()) {
        observer.disconnect();
        window.removeEventListener("scroll", onScroll);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [active, reduced]);

  // a quick wheel flick would carry the page straight past this section: when one wheel step would
  // overshoot its start (going down) or the end of its hold (going up), the page glides onto it
  // instead, so it is always seen. Ordinary scrolling never triggers this.
  useEffect(() => {
    const hold = holdRef.current;
    if (!hold || reduced) return;
    let catching = false;
    let controls: ReturnType<typeof animate<number>> | null = null;

    const glideTo = (target: number) => {
      catching = true;
      controls = animate(window.scrollY, target, {
        duration: CATCH_S,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (value) => window.scrollTo(0, value),
        onComplete: () => {
          catching = false;
          controls = null;
        },
      });
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      // while gliding, the flick's leftover wheel events are absorbed
      if (catching) {
        event.preventDefault();
        return;
      }
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
      const rect = hold.getBoundingClientRect();
      const start = window.scrollY + rect.top;
      const holdEnd = start + hold.offsetHeight - window.innerHeight;
      if (delta > 0 && rect.top > 1 && rect.top < delta) {
        event.preventDefault();
        glideTo(start);
      } else if (delta < 0 && window.scrollY > holdEnd + 1 && window.scrollY + delta < holdEnd) {
        event.preventDefault();
        glideTo(holdEnd);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("wheel", onWheel);
      controls?.stop();
    };
  }, [reduced]);


  return (
    <>
      <LiquidSeamWave topColor="#000000" bottomColor="#ffffff" />
      {/* a short hold: the section stays on screen for half a screen of scrolling, so a quick scroll
          still shows it before the services cards arrive (no sliding sheet; the page simply pauses) */}
      <div ref={holdRef} className={`relative z-20 bg-white ${HOLD_CLASS} md:h-[calc(100svh+var(--hold))]`}>
      <section
        ref={sectionRef}
        id="services"
        data-tone="light"
        aria-labelledby="services-editorial-heading"
        className="relative isolate flex flex-col items-center justify-center overflow-x-clip bg-white px-5 py-[clamp(5rem,12svh,7rem)] text-[#151716] md:sticky md:top-0 md:h-svh md:px-16 md:py-[clamp(7rem,13svh,12rem)] lg:px-20"
      >
        {/* the same box as the services section's content (same side padding, 1280px cap), so the
            grid drawn around it lines up with the services grid below and reads as one continuous grid */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-col items-center justify-center">
          <GridFrameAround padX="1.5rem" padY="2.25rem" />
          <h2 id="services-editorial-heading" className="sr-only">
            Branding, Technology &amp; Experiences That Scale.
          </h2>

          {/* Invisible rectangular bounding box aligning all 4 rows flush left and right */}
          <div
            aria-hidden="true"
            className="hidden w-fit max-w-full flex-col items-stretch gap-y-[0.16em] font-sans font-medium leading-[1.02] tracking-[-0.04em] text-[#151716] md:inline-flex md:text-[clamp(1.65rem,0.6rem+5.5vw,7.1rem)]"
          >
            {/* Line 1: Branding, [photo] */}
            <div className="flex w-full items-center justify-between gap-x-[0.22em] whitespace-nowrap">
              <span className="shrink-0">
                <LetterRun
                  text="Branding,"
                  startIndex={STEP.line1TextStart}
                  active={active}
                  reduced={reduced}
                />
              </span>
              <EditorialPhotoFrame
                photos={letteringPhotos}
                initialIndex={0}
                minWidthClass="min-w-[2.4em]"
                lit={active}
                delay={stepDelay(STEP.box1Trigger)}
                reduced={reduced}
                tilt={-1.5}
              />
            </div>

            {/* Line 2: [photo] Technology & */}
            <div className="flex w-full items-center justify-between gap-x-[0.22em] whitespace-nowrap">
              <EditorialPhotoFrame
                photos={letteringPhotos}
                initialIndex={1}
                minWidthClass="min-w-[1.15em]"
                lit={active}
                delay={stepDelay(STEP.box2Trigger)}
                reduced={reduced}
                tilt={2}
              />
              <span className="shrink-0">
                <LetterRun
                  text="Technology &"
                  startIndex={STEP.line2TextStart}
                  active={active}
                  reduced={reduced}
                />
              </span>
            </div>

            {/* Line 3: Experiences [photo] */}
            <div className="flex w-full items-center justify-between gap-x-[0.22em] whitespace-nowrap">
              <span className="shrink-0">
                <LetterRun
                  text="Experiences"
                  startIndex={STEP.line3TextStart}
                  active={active}
                  reduced={reduced}
                />
              </span>
              <EditorialPhotoFrame
                photos={letteringPhotos}
                initialIndex={2}
                minWidthClass="min-w-[1.9em]"
                lit={active}
                delay={stepDelay(STEP.box3Trigger)}
                reduced={reduced}
                tilt={-2}
              />
            </div>

            {/* Line 4: [photo] That Scale.[logo-chip] */}
            <div className="flex w-full items-center justify-between gap-x-[0.22em] whitespace-nowrap">
              <EditorialPhotoFrame
                photos={letteringPhotos}
                initialIndex={3}
                minWidthClass="min-w-[1.5em]"
                lit={active}
                delay={stepDelay(STEP.box4Trigger)}
                reduced={reduced}
                tilt={1.5}
              />
              <span className="inline-flex shrink-0 items-baseline">
                <span>
                  <LetterRun
                    text="That Scale."
                    startIndex={STEP.line4TextStart}
                    active={active}
                    reduced={reduced}
                  />
                </span>
                <LogoChip lit={active} delay={stepDelay(STEP.logoTrigger)} reduced={reduced} />
              </span>
            </div>
          </div>

          {/* Phones: each phrase large and centred on its own line, with the photo frame scaled in em so
              typography and imagery stay in alignment across every mobile/small-tablet width */}
          <div
            ref={phoneLetteringRef}
            aria-hidden="true"
            className="flex w-full flex-col items-center gap-y-[0.46em] font-sans text-[clamp(2.55rem,13.6vw,6.2rem)] font-medium leading-[1.02] tracking-[-0.045em] text-[#151716] md:hidden"
          >
            {PHONE_LINES.map((line, index) => (
              <div key={line.text} className="flex w-full flex-col items-center gap-y-[0.26em]">
                <p data-fit-line className="inline-flex items-baseline whitespace-nowrap text-center">
                  <LetterRun text={line.text} startIndex={STEP[line.start]} active={active} reduced={reduced} />
                  {index === PHONE_LINES.length - 1 && <LogoChip lit={active} delay={stepDelay(STEP.logoTrigger)} reduced={reduced} />}
                </p>
                <EditorialPhotoFrame
                  photos={letteringPhotos}
                  initialIndex={index}
                  minWidthClass="w-full"
                  lit={active}
                  delay={stepDelay(STEP[line.trigger])}
                  reduced={reduced}
                  tilt={index % 2 === 0 ? -1 : 1}
                  boxClass="h-[1.45em] rounded-[0.18em]"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
      </div>
    </>
  );
}
