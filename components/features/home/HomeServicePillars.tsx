"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Image from "@/components/ui/SiteImage";
import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import GridFrame, { GridFrameAround } from "@/components/ui/GridFrame";
import LiquidButton from "@/components/ui/LiquidButton";
import { useDevice } from "@/hooks";
import { PILLAR_ICONS } from "@/components/features/services/pillarIcons";
import { SERVICE_PILLARS, type ServicePillar } from "@/lib/servicePillars";
import { withPillarContent } from "@/lib/siteContent";
import { useHomeContent } from "@/lib/useSiteContent";
import CardVideo from "./CardVideo";
import { startAtFirstCard } from "./phoneRow";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Testing switch: true draws this section black with white text (the cards stay white). Flip back
 * to false for the normal white section.
 */
const DARK_SURFACE = false;

/** The section's surface, tone and ink, following DARK_SURFACE. */
const SURFACE = DARK_SURFACE
  ? { tone: "dark", bg: "bg-black", ink: "text-white", lead: "text-white/60", strong: "text-white/90", button: "solid" } as const
  : { tone: "light", bg: "bg-white", ink: "text-[#151716]", lead: "text-[#151716]/60", strong: "text-[#151716]/85", button: "ink" } as const;

/** The section's layer (the same as its neighbours). */
const SHEET = "z-20";

/** The lead line beside the heading. */
const LEAD_CLASS = `text-[clamp(1rem,0.9rem+0.35vw,1.2rem)] leading-relaxed ${SURFACE.lead}`;

/** Rises into place; `custom` is the delay in seconds. */
const RISE: Variants = {
  hidden: { opacity: 0, y: 24 },
  shown: (delay: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE, delay } }),
};

/** The card's video fills its top and fades out into the white below. */
const VIDEO_FADE = "[mask-image:linear-gradient(to_bottom,#000_35%,transparent_85%)]";

/** The hover and focus transitions on a desktop card (transform and opacity only). */
const CARD_EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";

/**
 * Screens with a real pointer that can hover (mice, trackpads). Touch screens wider than a phone
 * cannot hover, so their cards are shown open from the start.
 */
const HOVER_QUERY = "(hover: hover) and (pointer: fine)";

function subscribeToHover(onChange: () => void): () => void {
  const query = window.matchMedia(HOVER_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function useCanHover(): boolean {
  return useSyncExternalStore(
    subscribeToHover,
    () => window.matchMedia(HOVER_QUERY).matches,
    () => true,
  );
}

/** The pillar's icon in its small rounded square: dark on an open card, faint on a closed one. */
function PillarIconBadge({ pillar, dark }: { pillar: ServicePillar; dark: boolean }) {
  const Icon = PILLAR_ICONS[pillar.slug];
  return (
    <span
      aria-hidden
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.6rem] ${
        dark ? "bg-[#151716] text-white" : "bg-[#151716]/[0.05] text-[#151716]"
      }`}
    >
      <Icon className="h-4 w-4" strokeWidth={1.8} />
    </span>
  );
}

/** The call to explore, styled as the site's dark button (the whole card is the link). */
function ExploreCta({ pillar }: { pillar: ServicePillar }) {
  return (
    <span
      aria-hidden
      className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#151716] px-5 py-2.5 text-[0.82rem] font-medium text-white shadow-[0_10px_24px_-14px_rgba(21,23,22,0.7)]"
    >
      Explore {pillar.label.toLowerCase()}
      <span className={`inline-block transition-transform duration-300 ${CARD_EASE} group-hover:translate-x-1`}>→</span>
    </span>
  );
}

/**
 * The link to the pillar's page, laid over the whole card (its last child, above everything else),
 * so any part of a card opens it.
 */
function CardLink({ pillar }: { pillar: ServicePillar }) {
  return (
    <Link href={`/services/${pillar.slug}`} className="absolute inset-0 z-30 rounded-[22px] focus-visible:outline-none">
      <span className="sr-only">{pillar.label}</span>
    </Link>
  );
}

/** How the cards resize when one widens (framer's layout animation: transforms only). */
const LAYOUT_TRANSITION = { duration: 0.6, ease: EASE } as const;

interface DesktopPillarCardProps {
  pillar: ServicePillar;
  index: number;
  /** Shows the open look: the video, summary and prompt to explore. */
  open: boolean;
  /** Widens and grows taller than the others (the hovered or focused card). */
  wide: boolean;
  /** Whether the row resizes on hover at all (false on screens that cannot hover: all open, equal). */
  resizes: boolean;
  reduced: boolean;
  onActive: () => void;
}

/**
 * One pillar card on a wide screen, linking to its page. Closed: a large faint number at the top, a
 * faint brand watermark, and the icon and name at the bottom. Hovered or focused, it widens to about
 * twice the width of the others and grows taller (reaching above and below them), its video fades
 * in over the top, the number and watermark fade out, and the name rises to make room for a summary
 * and a prompt to explore. The resize is framer's layout animation (transforms); the rest is opacity
 * and transform. With reduced motion everything changes at once.
 */
function DesktopPillarCard({ pillar, index, open, wide, resizes, reduced, onActive }: DesktopPillarCardProps) {
  const number = `${String(index + 1).padStart(2, "0")}.`;
  const timing = `${reduced ? "duration-0" : "duration-500"} ${CARD_EASE}`;
  // what shows on an open card, and what only a closed one shows
  const opening = open ? "opacity-100" : "opacity-0";
  const closing = open ? "opacity-0" : "opacity-100";
  const size = !resizes ? "h-full flex-1" : wide ? "h-full flex-[1.8]" : "h-[min(50svh,34rem)] flex-1";

  return (
    <motion.article
      layout
      variants={RISE}
      custom={0.1 + index * 0.08}
      transition={reduced ? { duration: 0 } : LAYOUT_TRANSITION}
      onPointerEnter={onActive}
      onFocus={onActive}
      style={{ borderRadius: 22 }}
      className={`group relative flex flex-col overflow-hidden bg-white text-[#151716] ring-1 ring-black/[0.05] has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-[#151716] ${size} ${
        open ? "shadow-[0_30px_70px_-34px_rgba(21,23,22,0.3)]" : "shadow-[0_14px_40px_-28px_rgba(21,23,22,0.28)]"
      }`}
    >
      {/* the brand mark as a faint watermark, cropped into the bottom-right corner */}
      <Image
        src="/logo/Logoo-white.svg"
        alt=""
        aria-hidden
        width={626}
        height={590}
        className={`pointer-events-none absolute -bottom-[14%] -right-[22%] w-[82%] max-w-none select-none brightness-0 transition-opacity ${timing} ${
          open ? "opacity-0" : "opacity-[0.045]"
        }`}
      />

      {/* a small arrow, so a closed card reads as a link; the open card has its own button */}
      <motion.span
        layout="position"
        aria-hidden
        className={`absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#151716]/[0.05] text-[#151716] transition-opacity ${timing} ${closing}`}
      >
        →
      </motion.span>

      {/* the video, inset inside a thin white frame with its own rounded corners */}
      <motion.div
        layout="position"
        className={`absolute inset-x-2 top-2 h-[calc(64%-0.5rem)] overflow-hidden rounded-[16px] transition-opacity ${timing} ${VIDEO_FADE} ${opening}`}
      >
        <CardVideo
          src={pillar.videoSrc}
          poster={pillar.imageSrc}
          alt=""
          sizes="(max-width: 1280px) 40vw, 500px"
          className="object-cover"
          position={pillar.objectPosition}
        />
      </motion.div>

      <motion.span
        layout="position"
        aria-hidden
        className={`px-6 pt-5 text-[clamp(3.25rem,min(5.5vw,8svh),5rem)] font-light leading-none tracking-[-0.05em] text-[#151716]/[0.08] transition-opacity ${timing} ${closing}`}
      >
        {number}
      </motion.span>

      <motion.div layout="position" className="relative z-10 mt-auto px-6 pb-6 md:px-7 md:pb-7">
        {/* closed, the name sits at the bottom, over the space the details take when open */}
        <div className={`transition-transform ${timing} ${open ? "translate-y-0" : "translate-y-[8.625rem]"}`}>
          <PillarIconBadge pillar={pillar} dark={open} />
          <h3
            className={`mt-3 max-w-[14ch] font-normal tracking-[-0.03em] ${
              wide ? "text-[clamp(1.6rem,min(0.9rem+1.6vw,4.5svh),2.4rem)] leading-[1.05]" : "text-[1.15rem] leading-snug"
            }`}
          >
            {wide ? pillar.title : pillar.label}
          </h3>
        </div>

        <div
          className={`mt-2.5 h-[8rem] max-w-[32rem] transition-[opacity,transform] ${timing} ${opening} ${
            open || reduced ? "translate-y-0" : "translate-y-3"
          }`}
        >
          <p className="line-clamp-3 text-[0.9rem] leading-relaxed text-[#151716]/65">{pillar.summary}</p>
          <ExploreCta pillar={pillar} />
        </div>
      </motion.div>

      <CardLink pillar={pillar} />
    </motion.article>
  );
}

/**
 * One pillar card on a phone, always open: its video at the top fading into white, then the icon,
 * large title, summary and a prompt to explore.
 */
function MobilePillarCard({ pillar, index }: { pillar: ServicePillar; index: number }) {
  return (
    <motion.article
      variants={RISE}
      custom={0.1 + index * 0.08}
      className="relative flex flex-1 flex-col overflow-hidden rounded-[22px] bg-white text-[#151716] shadow-[0_30px_70px_-34px_rgba(21,23,22,0.3)] ring-1 ring-black/[0.05] has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-[#151716]"
    >
      <div className={`relative m-2 mb-0 aspect-[4/3] shrink-0 overflow-hidden rounded-[16px] ${VIDEO_FADE}`}>
        <CardVideo
          src={pillar.videoSrc}
          poster={pillar.imageSrc}
          alt=""
          sizes="92vw"
          className="object-cover"
          position={pillar.objectPosition}
        />
      </div>

      <div className="relative z-10 -mt-14 flex flex-1 flex-col items-start justify-end px-6 pb-6">
        <PillarIconBadge pillar={pillar} dark />
        <h3 className="mt-3 max-w-[14ch] text-[1.9rem] font-normal leading-[1.05] tracking-[-0.04em]">{pillar.title}</h3>
        <p className="mt-2.5 text-[0.85rem] leading-relaxed text-[#151716]/65">{pillar.summary}</p>
        <ExploreCta pillar={pillar} />
      </div>

      <CardLink pillar={pillar} />
    </motion.article>
  );
}

/**
 * What we do, on white: the heading on the left, a line of copy and a button on the right, and the
 * four pillar cards below. It scrolls like any other section. On a wide screen the four cards sit
 * in a row and the one under the pointer or keyboard focus widens open while the others make room
 * (the line of copy follows the card last opened); screens that cannot hover show every card open. Phones show a row of open cards to
 * swipe through. Each card links to its pillar's page.
 */
export default function HomeServicePillars() {
  // the built-in pillars with the admin's titles, summaries, pictures and clips (/admin/home)
  const home = useHomeContent();
  const pillars = useMemo(() => SERVICE_PILLARS.map((pillar) => withPillarContent(pillar, home)), [home]);
  const reduced = Boolean(useReducedMotion());
  const canHover = useCanHover();
  const { isMobile } = useDevice();
  const [activeIndex, setActiveIndex] = useState(0);
  // the card under the pointer or keyboard focus (none: all four the same size)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const header = (
    <motion.div
      initial={reduced ? false : "hidden"}
      whileInView="shown"
      viewport={{ once: true, margin: "-10%" }}
      className="grid w-full gap-6 md:grid-cols-[1.15fr_1fr] md:items-start md:gap-12"
    >
      <motion.h2
        id="pillars-heading"
        variants={RISE}
        className="max-w-[14ch] font-normal leading-[1.02] tracking-[-0.045em]"
        style={{ fontSize: "clamp(2.4rem, min(1rem + 4vw, 8svh), 5.5rem)" }}
      >
        Four crafts, one roof.
      </motion.h2>
      {/* top-aligned with the heading; the button stays put (no pointer-following here) */}
      <motion.div variants={RISE} custom={0.12} className="max-w-[34rem] md:justify-self-end md:pt-[0.35em]">
        {isMobile ? (
          <p className={LEAD_CLASS}>
            <span className={SURFACE.strong}>Technology, branding, marketing and media,</span> made by one team, so every part
            of your business pulls the same way.
          </p>
        ) : (
          // the line follows the card last opened: all four sit in the same spot and cross-fade, so nothing shifts
          <div className="grid">
            {pillars.map((pillar, index) => (
              <p
                key={pillar.slug}
                aria-hidden={index !== activeIndex}
                className={`${LEAD_CLASS} [grid-area:1/1] transition-[opacity,translate] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  index === activeIndex ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-1.5 opacity-0"
                }`}
              >
                <span className={SURFACE.strong}>{pillar.lead.strong}</span> {pillar.lead.rest}
              </p>
            ))}
          </div>
        )}
        <div className="mt-[clamp(1rem,3svh,1.75rem)]">
          <LiquidButton href="/#contact" variant={SURFACE.button} className="px-6 py-3 text-[0.8rem]">
            Start a project <span aria-hidden>→</span>
          </LiquidButton>
        </div>
      </motion.div>
    </motion.div>
  );

  if (isMobile) {
    return (
      <section id="what-we-do" data-tone={SURFACE.tone} aria-labelledby="pillars-heading" className={`relative px-5 pb-20 pt-20 ${SHEET} ${SURFACE.bg} ${SURFACE.ink}`}>
        <GridFrame tone={SURFACE.tone} top="1.5rem" bottom="1.5rem" widthClass="w-[calc(100%-1.5rem)]" />
        {header}
        {/* one row of open cards you swipe sideways, running to the screen's edges with the section's
            padding kept inside, snapping card by card; each card most of the screen wide, so the next one peeks in */}
        <motion.div
          ref={startAtFirstCard}
          initial={reduced ? false : "hidden"}
          whileInView="shown"
          viewport={{ once: true, margin: "-8%" }}
          className="-mx-5 mb-[-1rem] mt-8 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto overscroll-x-contain px-5 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {pillars.map((pillar, index) => (
            <div key={pillar.slug} className="flex w-[84%] shrink-0 snap-start flex-col">
              <MobilePillarCard pillar={pillar} index={index} />
            </div>
          ))}
        </motion.div>
      </section>
    );
  }

  return (
    <section
      id="what-we-do"
      data-tone={SURFACE.tone}
      aria-labelledby="pillars-heading"
      className={`relative px-10 pb-[clamp(5rem,10vw,8rem)] pt-[clamp(5.5rem,12svh,8rem)] md:px-16 lg:px-20 overflow-x-clip ${SHEET} ${SURFACE.bg} ${SURFACE.ink}`}
    >
      {/* the grid hugs the content block, with the lines running on to the stage's edges (clipped there) */}
      <div className="relative mx-auto flex w-full max-w-[1280px] flex-col gap-[clamp(1.75rem,5svh,3.5rem)]">
        <GridFrameAround tone={SURFACE.tone} padX="1.5rem" padY="2.25rem" />
        {header}
        {/* the row is as tall as an open card, so a card widening never pushes the page below */}
        <motion.div
          initial={reduced ? false : "hidden"}
          whileInView="shown"
          viewport={{ once: true, margin: "-8%" }}
          onPointerLeave={() => setHoveredIndex(null)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHoveredIndex(null);
          }}
          className="flex h-[min(64svh,44rem)] w-full flex-row items-center gap-5"
        >
          {pillars.map((pillar, index) => (
            <DesktopPillarCard
              key={pillar.slug}
              pillar={pillar}
              index={index}
              open={!canHover || hoveredIndex === index}
              wide={canHover && hoveredIndex === index}
              resizes={canHover}
              reduced={reduced}
              onActive={() => {
                setActiveIndex(index);
                setHoveredIndex(index);
              }}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
