"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, type Variants } from "framer-motion";
import GridFrame, { GridFrameAround } from "@/components/ui/GridFrame";
import LiquidButton from "@/components/ui/LiquidButton";
import { useDevice } from "@/hooks";
import { PILLAR_ICONS } from "@/components/features/services/pillarIcons";
import { SERVICE_PILLARS, type ServicePillar } from "@/lib/servicePillars";
import { withPillarContent } from "@/lib/siteContent";
import { useHomeContent } from "@/lib/useSiteContent";
import CardVideo from "./CardVideo";

const EASE = [0.22, 1, 0.36, 1] as const;
/** How the cards resize when the next one opens (framer's layout animation: transforms only). */
const LAYOUT_TRANSITION = { duration: 0.7, ease: EASE } as const;
const PILLAR_COUNT = SERVICE_PILLARS.length;
/** How far the page scrolls while each card is the open one, in viewport heights. */
const SCROLL_PER_CARD_DVH = 55;

/** The lead line beside the heading. */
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

const LEAD_CLASS = `text-[clamp(1rem,0.9rem+0.35vw,1.2rem)] leading-relaxed ${SURFACE.lead}`;

/** Rises into place; `custom` is the delay in seconds. */
const RISE: Variants = {
  hidden: { opacity: 0, y: 24 },
  shown: (delay: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE, delay } }),
};

/** The open card's video fills its top three-quarters and fades out into the white below. */
const VIDEO_FADE = "[mask-image:linear-gradient(to_bottom,#000_35%,transparent_85%)]";

interface PillarCardProps {
  pillar: ServicePillar;
  index: number;
  active: boolean;
  reduced: boolean;
}

/**
 * One pillar card, linking to its page. Closed: its large faint number at the top, an open middle,
 * and its icon and name at the bottom. Open: about twice as wide and half again as tall (reaching
 * above and below the others): its video fills the top three-quarters and fades into white, and the
 * icon, large title, summary and a prompt to explore sit on the white at the bottom. Phones show every card open.
 */
function PillarCard({ pillar, index, active, reduced }: PillarCardProps) {
  const Icon = PILLAR_ICONS[pillar.slug];
  const number = `${String(index + 1).padStart(2, "0")}.`;

  return (
    <motion.article
      layout
      variants={RISE}
      custom={0.1 + index * 0.08}
      transition={reduced ? { duration: 0 } : LAYOUT_TRANSITION}
      style={{ borderRadius: 22 }}
      className={`group relative flex flex-col overflow-hidden bg-white text-[#151716] ring-1 ring-black/[0.05] transition-shadow duration-500 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-[#151716] ${
        active
          ? "shadow-[0_30px_70px_-34px_rgba(21,23,22,0.3)] md:h-[min(50dvh,36rem)] md:flex-[1.8]"
          : "shadow-[0_14px_40px_-28px_rgba(21,23,22,0.28)] hover:shadow-[0_22px_50px_-28px_rgba(21,23,22,0.34)] md:h-[min(35dvh,24rem)] md:flex-1"
      }`}
    >
      {/* closed cards carry the brand mark as a faint watermark, cropped into the bottom-right corner */}
      {!active && (
        <Image
          src="/logo/Logoo-white.svg"
          alt=""
          aria-hidden
          width={626}
          height={590}
          className="pointer-events-none absolute -bottom-[14%] -right-[22%] w-[82%] max-w-none select-none brightness-0 opacity-[0.045] transition-[opacity,scale] duration-700 ease-out group-hover:scale-105 group-hover:opacity-[0.07]"
        />
      )}

      {/* closed cards carry a small arrow, so they read as links; the open card has its own button */}
      {!active && (
        <span
          aria-hidden
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#151716]/[0.05] text-[#151716] transition-[background-color,color,rotate] duration-300 group-hover:-rotate-45 group-hover:bg-[#151716] group-hover:text-white"
        >
          →
        </span>
      )}

      {active ? (
        <motion.div
          layout="position"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, ease: EASE, delay: 0.12 }}
          // inset inside a thin white frame with its own rounded corners, as in the reference
          className={`relative m-2 mb-0 aspect-[4/3] shrink-0 overflow-hidden rounded-[16px] md:absolute md:inset-x-2 md:top-2 md:m-0 md:aspect-auto md:h-[calc(66%-0.5rem)] ${VIDEO_FADE}`}
        >
          <CardVideo
            src={pillar.videoSrc}
            poster={pillar.imageSrc}
            alt=""
            sizes="(max-width: 768px) 92vw, 34vw"
            className="object-cover"
            position={pillar.objectPosition}
          />
        </motion.div>
      ) : (
        <motion.span
          layout="position"
          aria-hidden
          className="hidden px-6 pt-5 text-[clamp(3.25rem,min(5.5vw,8dvh),5rem)] font-light leading-none tracking-[-0.05em] text-[#151716]/[0.08] md:block"
        >
          {number}
        </motion.span>
      )}

      <motion.div layout="position" className={`relative z-10 flex flex-1 flex-col items-start justify-end px-6 pb-6 md:px-7 md:pb-7 ${active ? "-mt-14 md:mt-0" : ""}`}>
        <span
          aria-hidden
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.6rem] transition-colors duration-500 ${
            active ? "bg-[#151716] text-white" : "bg-[#151716]/[0.05] text-[#151716]"
          }`}
        >
          <Icon className="h-4 w-4" strokeWidth={1.8} />
        </span>

        <h3
          className={
            active
              ? "mt-3 max-w-[14ch] font-normal leading-[1.05] tracking-[-0.04em] text-[clamp(1.9rem,min(1rem+2.2vw,5.5dvh),3rem)]"
              : "mt-3 max-w-[11ch] text-[1.1rem] font-normal leading-snug tracking-[-0.02em]"
          }
        >
          {/* the link covers the whole card (its ::after), so any part of a card opens its page */}
          <Link
            href={`/services/${pillar.slug}`}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {active ? pillar.title : pillar.label}
          </Link>
        </h3>

        <motion.div
          hidden={!active}
          initial={false}
          animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={reduced ? { duration: 0 } : { duration: 0.55, ease: EASE, delay: 0.2 }}
          className="mt-2.5 w-full max-w-[32rem]"
        >
          <p className="text-[clamp(0.85rem,min(0.72rem+0.4vw,2dvh),0.98rem)] leading-relaxed text-[#151716]/65">{pillar.summary}</p>
          {/* the call to explore, styled as the site's dark button (the whole card is the link) */}
          <span
            aria-hidden
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#151716] px-5 py-2.5 text-[0.82rem] font-medium text-white shadow-[0_10px_24px_-14px_rgba(21,23,22,0.7)] transition-[background-color,box-shadow] duration-300 group-hover:bg-black group-hover:shadow-[0_14px_28px_-14px_rgba(21,23,22,0.85)]"
          >
            Explore {pillar.label.toLowerCase()}
            <span className="inline-block transition-[translate] duration-300 group-hover:translate-x-1">→</span>
          </span>
        </motion.div>
      </motion.div>
    </motion.article>
  );
}

/**
 * What we do, on white. On desktop the whole section (heading on the left, a line of copy and a
 * button on the right, and the four pillar cards below) fits one screen and holds still while the
 * page scrolls past it; each card in turn widens open with its details as the scroll reaches it
 * (normal scrolling, never locked). Each card links to its pillar's page. Phones show the cards
 * stacked, all open. The white clients section follows, rising over the end.
 */
export default function HomeServicePillars() {
  // the built-in pillars with the admin's titles, summaries, pictures and clips (/admin/home)
  const home = useHomeContent();
  const pillars = useMemo(() => SERVICE_PILLARS.map((pillar) => withPillarContent(pillar, home)), [home]);
  const reduced = Boolean(useReducedMotion());
  const { isMobile } = useDevice();
  const runwayRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({ target: runwayRef, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    const next = Math.min(PILLAR_COUNT - 1, Math.max(0, Math.floor(progress * PILLAR_COUNT)));
    setActiveIndex((current) => (current === next ? current : next));
  });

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
        style={{ fontSize: "clamp(2.4rem, min(1rem + 4vw, 8dvh), 5.5rem)" }}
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
          // the line follows the open card: all four sit in the same spot and cross-fade, so nothing shifts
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
        <div className="mt-[clamp(1rem,3dvh,1.75rem)]">
          <LiquidButton href="/#contact" variant={SURFACE.button} className="px-6 py-3 text-[0.8rem]">
            Start a project <span aria-hidden>→</span>
          </LiquidButton>
        </div>
      </motion.div>
    </motion.div>
  );

  const cards = (
    <motion.div
      initial={reduced ? false : "hidden"}
      whileInView="shown"
      viewport={{ once: true, margin: "-8%" }}
      className={
        isMobile
          ? // phones: one row of open cards you swipe sideways (instead of four stacked), running to the
            // screen's edges with the section's padding kept inside, snapping card by card
            "-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto overscroll-x-contain px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          : "flex w-full flex-col gap-4 md:flex-row md:items-center md:gap-5"
      }
    >
      {pillars.map((pillar, index) =>
        isMobile ? (
          // each card most of the screen wide, so the next one peeks in
          <div key={pillar.slug} className="flex w-[84%] shrink-0 snap-start flex-col [&>article]:flex-1">
            <PillarCard pillar={pillar} index={index} active reduced={reduced} />
          </div>
        ) : (
          <PillarCard key={pillar.slug} pillar={pillar} index={index} active={index === activeIndex} reduced={reduced} />
        ),
      )}
    </motion.div>
  );

  if (isMobile) {
    return (
      <section id="what-we-do" data-tone={SURFACE.tone} aria-labelledby="pillars-heading" className={`relative px-5 pb-20 pt-20 ${SHEET} ${SURFACE.bg} ${SURFACE.ink}`}>
        <GridFrame tone={SURFACE.tone} top="1.5rem" bottom="1.5rem" widthClass="w-[calc(100%-1.5rem)]" />
        {header}
        {/* the scroll tracker needs an element on phones too (nothing pins here) */}
        <div ref={runwayRef} className="mt-12">{cards}</div>
      </section>
    );
  }

  return (
    <section id="what-we-do" data-tone={SURFACE.tone} aria-labelledby="pillars-heading" className={`relative ${SHEET} ${SURFACE.bg} ${SURFACE.ink}`}>
      {/* the runway: the whole section stays pinned on screen while the page scrolls through it */}
      <div ref={runwayRef} className="relative" style={{ height: `${100 + PILLAR_COUNT * SCROLL_PER_CARD_DVH}dvh` }}>
        {/* the grid hugs the content block: medium, even spacing to its lines on every screen size,
            with the lines running on to the stage's edges (clipped there) */}
        <div className="sticky top-0 flex h-dvh flex-col justify-center overflow-hidden px-10 pb-[clamp(2.75rem,6dvh,4.5rem)] pt-[clamp(5.5rem,12dvh,8rem)] md:px-16 lg:px-20">
          <div className="relative mx-auto flex w-full max-w-[1280px] flex-col gap-[clamp(1.25rem,4dvh,3rem)]">
            <GridFrameAround tone={SURFACE.tone} padX="1.5rem" padY="2.25rem" />
            {header}
            {cards}
          </div>
        </div>
      </div>
      {/* breathing room after the pinned cards, before the testimonials, so the last card's shadow is
          never clipped by the next section */}
      <div aria-hidden className="h-[clamp(4.5rem,9vw,7rem)]" />
    </section>
  );
}
