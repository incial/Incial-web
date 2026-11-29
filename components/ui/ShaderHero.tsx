"use client";

import { useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import Breadcrumbs, { type BreadcrumbItem } from "@/components/ui/Breadcrumbs";
import ScrollHint from "@/components/ui/ScrollHint";
import LightRays from "@/components/ui/LightRays";
import BannerGrid from "@/components/ui/BannerGrid";
import { breadcrumbJsonLd } from "@/lib/seo";

interface ShaderHeroProps {
  breadcrumbs: BreadcrumbItem[];
  title: ReactNode;
  /** Classes for the heading, e.g. its size. */
  titleClassName?: string;
  tagline?: ReactNode;
  /** A picture drawn behind the words, over the light. */
  image?: string;
  /** How strongly the picture shows (0 to 1); 0.1 is a soft wash. */
  imageOpacity?: number;
  /** id of the element the "Scroll down" hint scrolls to. */
  scrollTargetId: string;
  /**
   * Start as a shorter band with the curved bottom already in place, so the first section of the
   * page shows below it (no "Scroll down" hint). The default is a full-screen opening.
   */
  compact?: boolean;
  /**
   * Something decorative drawn over the light and behind the words. Every banner gets the faint
   * square line grid by default (BannerGrid); pass `null` for none.
   */
  decoration?: ReactNode;
}

/** The shorter band: a little lower on phones (below 768px), so more of the page shows under it. */
const COMPACT_HEIGHT = "h-[46dvh] min-h-[27rem] pt-20 md:h-[56dvh] md:min-h-[34rem] md:pt-24";
/** The full-screen opening: slightly short of the screen on phones, the whole screen from 768px. */
const FULL_HEIGHT = "h-[84dvh] min-h-[28rem] md:h-dvh";

function ramp(value: number, from: number, to: number): number {
  return Math.min(1, Math.max(0, (value - from) / (to - from)));
}

/**
 * A black opening (full-screen, or a shorter band with `compact`), the same as the Products page: a
 * near-black surface lit by soft light rays from the top, a faint square grid, an optional picture, breadcrumbs, a heading, and the "Scroll down" hint. Its lower corners are
 * square at the top of the page and round off as it scrolls away, and its words fade as it goes.
 */
export default function ShaderHero({
  breadcrumbs,
  title,
  titleClassName = "text-5xl font-bold md:text-7xl",
  tagline,
  image,
  imageOpacity = 0.1,
  scrollTargetId,
  compact = false,
  decoration,
}: ShaderHeroProps) {
  const banner = decoration === undefined ? <BannerGrid /> : decoration;
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // While the hero scrolls away, its words move down at half the scroll speed, so they stay in the
  // middle of the black that is still on screen (instead of leaving with the top of the page), and
  // fade only once that space gets small.
  const opacity = useTransform(scrollYProgress, (progress) => 1 - ramp(progress, 0.45, 0.75));
  const contentY = useTransform(scrollYProgress, (progress) => `${progress * 50}dvh`);
  // the hint belongs to the first screen: it fades as soon as scrolling starts, so it never sits
  // inside the curved bottom edge while the hero scrolls away
  const hintOpacity = useTransform(scrollYProgress, (progress) => 1 - ramp(progress, 0, 0.08));
  // the compact band is curved from the start; the full-screen one rounds off as it scrolls away
  const curve = useTransform(scrollYProgress, (progress) =>
    // capped by the width too, so narrow phones get a gentle curve rather than a bowl
    compact ? "min(14dvh, 16vw)" : `${14 * ramp(progress, 0, 0.25)}dvh`,
  );

  return (
    <motion.section
      ref={ref}
      data-tone="dark"
      style={{ ["--hero-curve" as string]: curve }}
      className={`relative z-10 flex ${compact ? COMPACT_HEIGHT : FULL_HEIGHT} flex-col items-center justify-center overflow-hidden bg-[#0a0a0b] px-6 pb-[10dvh] text-center text-white md:pb-[14dvh] [border-bottom-left-radius:50%_var(--hero-curve)] [border-bottom-right-radius:50%_var(--hero-curve)]`}
    >
      {/* the visible breadcrumbs, as structured data for search results */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbJsonLd(breadcrumbs, pathname) }} />
      {/* light falling from the top of the banner onto the heading (React Bits' LightRays), leaning
          a little toward the cursor */}
      <div className="absolute inset-0 z-0">
        <LightRays
          raysOrigin="top-center"
          raysColor="#ffffff"
          raysSpeed={0.8}
          lightSpread={0.6}
          rayLength={1.6}
          glow={0.5}
          haze={0.3}
          intensity={0.85}
          mouseInfluence={0.08}
        />
      </div>

      {image && (
        <Image
          src={image}
          alt=""
          fill
          priority
          sizes="100vw"
          style={{ opacity: imageOpacity }}
          className="pointer-events-none z-[1] object-cover"
        />
      )}

      {banner !== null && <div className="pointer-events-none absolute inset-0 z-[2]">{banner}</div>}

      <motion.div style={{ opacity, y: contentY }} className="relative z-10 flex max-w-3xl flex-col items-center">
        <div className="mb-8 flex justify-center">
          <Breadcrumbs items={breadcrumbs} variant="pill" size="lg" />
        </div>
        <h1 className={`mb-4 ${titleClassName}`}>{title}</h1>
        {tagline && <p className="text-[14px] italic text-gray-400">{tagline}</p>}
      </motion.div>

      {!compact && (
        <motion.div style={{ opacity: hintOpacity }} className="absolute inset-x-0 bottom-[clamp(1.5rem,5dvh,3rem)] z-10 flex justify-center">
          <ScrollHint delay={0.8} targetId={scrollTargetId} />
        </motion.div>
      )}
    </motion.section>
  );
}
