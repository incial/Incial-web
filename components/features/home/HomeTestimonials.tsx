"use client";

import { useMemo, useRef, useState } from "react";
import Image from "@/components/ui/SiteImage";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform, type Variants } from "framer-motion";
import { useTilt } from "@/hooks/useTilt";
import CardVideo from "./CardVideo";
import { useHomeContent } from "@/lib/useSiteContent";
import type { Client, Testimonial } from "@/lib/dataLoader";
import { normalizeImageUrl } from "@/lib/imageUtils";
import { useClientsData } from "@/lib/useClientsData";
import { useSectionsConfig } from "@/lib/useSectionsConfig";
import { PHONE_ROW, PHONE_ROW_ITEM, startAtFirstCard } from "./phoneRow";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Delay between neighbouring cards as they rise in. */
const CARD_STAGGER_S = 0.08;

const BLUR_HEADING: Variants = {
  hidden: { opacity: 0, y: 28, filter: "blur(12px)" },
  shown: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 1.0, ease: EASE },
  },
};

const BLUR_UP: Variants = {
  hidden: { opacity: 0, y: 20, filter: "blur(8px)" },
  shown: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.85, ease: EASE, delay },
  }),
};

// the delay lives in the variant (`custom` is the card's index): a variant's own transition
// overrides the element's `transition` prop, so a delay set there would be ignored
const FADE_UP: Variants = {
  hidden: { opacity: 0, y: 30, scale: 0.96, filter: "blur(10px)" },
  shown: (index: number = 0) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.9, ease: EASE, delay: index * CARD_STAGGER_S },
  }),
};

const DEFAULT_TESTIMONIALS: readonly Testimonial[] = [
  {
    id: "homescapes",
    quote:
      "Incial took us from an offline-only home décor seller to a full-fledged direct-to-consumer brand. Their Shopify architecture and curated visual identity completely transformed how customers discover and shop with us.",
    author: "Homescapes",
    role: "E-commerce & Brand Identity",
  },
  {
    id: "funfee",
    quote:
      "From curiosity teasers to high-energy launch reels, Incial turned our new venue into the most talked-about family destination in town—bringing 18,000 organic followers and over 4.6 million views in just three weeks.",
    author: "Funfee",
    role: "Social Media & Brand Launch",
  },
  {
    id: "livelong-wealth",
    quote:
      "Their educational strategy and relatable content broke down complex financial concepts for our audience, building a loyal investor community and growing our Assets Under Management from 33 lakhs to 42 Cr.",
    author: "Livelong Wealth",
    role: "Financial Services Marketing",
  },
];

const CLIENT_LOGO_FALLBACKS: Record<string, string> = {
  homescapes: "/clients/homescapes.png",
  funfee: "/clients/funfee.png",
  "livelong-wealth": "/clients/livelong.png",
  livelong: "/clients/livelong.png",
  datalabs: "/clients/datalabs.png",
  blaupunkt: "/clients/blaupunkt.png",
  "blaupunkt-ev": "/clients/blaupunkt.png",
  voltant: "/clients/voltant.png",
  "voltant-energy": "/clients/voltant.png",
  ajce: "/clients/ajce.png",
  "amal-jyothi-college": "/clients/ajce.png",
  jaybees: "/clients/jaybees.png",
  "esla-spices": "/clients/esla-spices.png",
  eutropics: "/clients/eutropics.png",
  fotoloom: "/clients/fotoloom.png",
  manna: "/clients/manna.png",
  miraco: "/clients/miraco.png",
};

const CASE_STUDY_SLUGS: Record<string, string> = {
  homescapes: "/case-studies/homescapes",
  funfee: "/case-studies/funfee",
  datalabs: "/case-studies/datalabs",
  "livelong-wealth": "/case-studies/livelong-wealth",
  livelong: "/case-studies/livelong-wealth",
  internhub: "/case-studies/internhub",
  blaupunkt: "/case-studies/blaupunkt",
};

function normalizeKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, "-");
}

function caseHrefFor(item: Testimonial): string {
  const key = item.id.toLowerCase();
  if (CASE_STUDY_SLUGS[key]) return CASE_STUDY_SLUGS[key];
  return CASE_STUDY_SLUGS[normalizeKey(item.author)] ?? "/case-studies";
}

function logoForTestimonial(item: Testimonial, clients: ReadonlyArray<Client>): string | null {
  const idKey = normalizeKey(item.id);
  const authorKey = normalizeKey(item.author);

  // Prefer matching local fallback logos for crisp rendering, then fall back to CMS client logos.
  if (CLIENT_LOGO_FALLBACKS[idKey]) return CLIENT_LOGO_FALLBACKS[idKey];
  if (CLIENT_LOGO_FALLBACKS[authorKey]) return CLIENT_LOGO_FALLBACKS[authorKey];

  const matched = clients.find(
    (client) =>
      normalizeKey(client.id) === idKey ||
      normalizeKey(client.name) === authorKey ||
      authorKey.includes(normalizeKey(client.name)),
  );
  return matched?.src ? normalizeImageUrl(matched.src) : null;
}

function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

const AVATAR_LOGOS = [
  { id: "homescapes", name: "Homescapes", src: "/clients/homescapes.png" },
  { id: "funfee", name: "Funfee", src: "/clients/funfee.png" },
  { id: "datalabs", name: "DataLabs", src: "/clients/datalabs.png" },
  { id: "blaupunkt", name: "Blaupunkt", src: "/clients/blaupunkt.png" },
  { id: "livelong", name: "Livelong Wealth", src: "/clients/livelong.png" },
] as const;

/**
 * Five rounded colored client logos sitting together with a small (~25%) overlap at rest,
 * smoothly separating into five distinct circles when hovered or focused.
 */
function ClientLogoStack({ reduced }: { reduced: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const center = (AVATAR_LOGOS.length - 1) / 2;

  return (
    <div
      className="mt-7 inline-flex items-center justify-center px-6 py-2"
      onPointerEnter={() => setExpanded(true)}
      onPointerLeave={() => setExpanded(false)}
      onFocusCapture={() => setExpanded(true)}
      onBlurCapture={() => setExpanded(false)}
    >
      <div className="flex items-center -space-x-3">
        {AVATAR_LOGOS.map((logo, index) => {
          const spreadX = (index - center) * 26;
          return (
            <motion.span
              key={logo.id}
              tabIndex={0}
              title={logo.name}
              initial={false}
              animate={
                reduced
                  ? { x: 0, scale: 1 }
                  : {
                      x: expanded ? spreadX : 0,
                      scale: expanded ? 1.02 : 1,
                    }
              }
              whileHover={reduced ? undefined : { scale: 1.1, zIndex: 20 }}
              transition={{ duration: 0.42, ease: EASE }}
              className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white shadow-xs ring-1 ring-black/[0.08] will-change-transform focus-visible:z-20 sm:h-12 sm:w-12"
              style={{ zIndex: AVATAR_LOGOS.length - index }}
            >
              <Image
                src={logo.src}
                alt={logo.name}
                fill
                sizes="48px"
                className="object-contain p-2"
              />
            </motion.span>
          );
        })}
      </div>
    </div>
  );
}

function HomeTestimonialsContent({
  items,
  clients,
}: {
  items: readonly Testimonial[];
  clients: ReadonlyArray<Client>;
}) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const reduced = Boolean(useReducedMotion());
  const tilt = useTilt();
  // the case story cards edited at /admin/home (the built-in ones until they load)
  const { stories } = useHomeContent();

  // Matches HomeHero: as the bottom scrolls up, it rounds into a wide convex curve over the black section below.
  const { scrollYProgress } = useScroll({
    target: surfaceRef,
    offset: ["end end", "end start"],
  });
  const curve = useTransform(scrollYProgress, (progress) => {
    const amount = Math.min(1, Math.max(0, progress / 0.35));
    return `min(${14 * amount}svh, ${16 * amount}vw)`;
  });

  return (
    <section
      id="testimonials"
      data-tone="light"
      aria-labelledby="testimonials-heading"
      className="relative z-30 w-full"
    >
      <motion.div
        ref={surfaceRef}
        style={{ ["--section-curve" as string]: curve }}
        className="relative bg-white px-6 pb-[clamp(6.5rem,13svh,9.5rem)] pt-[clamp(2rem,4vw,3.5rem)] text-[#151716] [border-bottom-left-radius:50%_var(--section-curve)] [border-bottom-right-radius:50%_var(--section-curve)] md:px-12"
      >
        <div className="mx-auto max-w-[1260px] pt-[clamp(1.5rem,3vw,2.5rem)]">
          {/* Centered header: concise headline, subtitle, and hover-separated colored client logos below */}
          <motion.div
            initial={reduced ? false : "hidden"}
            whileInView="shown"
            viewport={{ once: true, margin: "-8%" }}
            className="mx-auto flex max-w-[64rem] flex-col items-center text-center"
          >
            {/* on the same scale as the site's other section headings (hero, services, contact) */}
            <motion.h2
              id="testimonials-heading"
              variants={BLUR_HEADING}
              className="max-w-[16ch] text-balance font-sans font-normal leading-[1.04] tracking-[-0.045em] text-[#151716] will-change-[transform,opacity,filter]"
              style={{ fontSize: "clamp(2.6rem, 1.2rem + 5vw, 6rem)" }}
            >
              Teams who built and scaled with us.
            </motion.h2>

            <motion.p
              variants={BLUR_UP}
              custom={0.12}
              className="mt-[clamp(1rem,2vw,1.5rem)] text-[clamp(1rem,0.88rem+0.45vw,1.25rem)] text-[#151716]/60 will-change-[transform,opacity,filter]"
            >
              60+ Happy Clients across branding, technology &amp; media.
            </motion.p>

            <motion.div
              variants={BLUR_UP}
              custom={0.22}
              className="will-change-[transform,opacity,filter]"
            >
              <ClientLogoStack reduced={reduced} />
            </motion.div>
          </motion.div>

          {/* 4 Portrait Case Story Cards: on phones one swipeable row (each card most of the screen
              wide, the next one peeking in) instead of four screens of scrolling */}
          <div ref={startAtFirstCard} className={`mt-8 sm:mt-12 ${PHONE_ROW} sm:grid-cols-2 lg:grid-cols-4`}>
            {stories.map((card, index) => (
              <motion.div
                key={card.id}
                initial={reduced ? false : "hidden"}
                whileInView="shown"
                viewport={{ once: true, margin: "-6%" }}
                variants={FADE_UP}
                custom={index}
                className={`group flex flex-col [perspective:900px] will-change-[transform,opacity,filter] ${PHONE_ROW_ITEM}`}
              >
                {/* lifts on hover and tilts gently toward the mouse (the tilt eases with the lift) */}
                <Link
                  href={`/case-studies/${card.slug}`}
                  onPointerMove={tilt.onPointerMove}
                  onPointerLeave={tilt.onPointerLeave}
                  className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-[#151716] shadow-sm transition-[translate,rotate,box-shadow] duration-500 ease-out group-hover:-translate-y-1 group-hover:shadow-[0_24px_48px_-24px_rgba(0,0,0,0.55)]"
                >
                  {card.videoSrc ? (
                    <CardVideo
                      src={card.videoSrc}
                      poster={card.imageSrc}
                      alt={`${card.client} — ${card.scope}`}
                      sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 24vw"
                      className="object-cover group-hover:scale-105"
                      position={card.position}
                    />
                  ) : (
                    <Image
                      src={card.imageSrc}
                      alt={`${card.client} — ${card.scope}`}
                      fill
                      sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 24vw"
                      style={{ objectPosition: card.position }}
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  )}

                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10"
                  />

                  {/* Top-left frosted pill */}
                  <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3 py-1 text-[11px] font-medium text-[#151716] shadow-xs backdrop-blur-sm">
                    <span aria-hidden className="text-[9px]">▶</span>
                    {card.badge}
                  </span>

                  {/* Bottom client info */}
                  <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 p-4 text-white">
                    {card.logoSrc && (
                      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white/95 p-1.5 shadow-xs">
                        <Image src={card.logoSrc} alt="" fill sizes="36px" className="object-contain p-1" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold leading-tight text-white">
                        {card.client}
                      </p>
                      <p className="truncate text-xs text-white/75">{card.scope}</p>
                    </div>
                  </div>
                </Link>

                <div className="mt-3 flex items-center justify-between gap-3 px-0.5 text-xs">
                  <span className="truncate font-medium text-[#151716]/75">{card.metric}</span>
                  <Link
                    href={`/case-studies/${card.slug}`}
                    aria-label={`Read ${card.client} case study`}
                    // padded out (and pulled back by the same margin) so the small link is an easy tap target
                    className="-mx-2 -my-2.5 shrink-0 px-2 py-2.5 font-medium text-[#151716]/55 underline-offset-4 transition-colors group-hover:text-[#151716] group-hover:underline"
                  >
                    Case{" "}
                    <span aria-hidden className="inline-block transition-[translate] duration-300 group-hover:translate-x-1">
                      →
                    </span>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Secondary Quote Cards Row */}
          <motion.div
            initial={reduced ? false : "hidden"}
            whileInView="shown"
            viewport={{ once: true, margin: "-6%" }}
            variants={BLUR_UP}
            custom={0.05}
            className="mt-14 flex flex-wrap items-center justify-between gap-4 will-change-[transform,opacity,filter]"
          >
            <p className="text-sm font-medium text-[#151716]/65">
              More from the teams we work with
            </p>
            <Link
              href="/case-studies"
              className="group/all inline-flex items-center gap-1.5 text-sm font-medium text-[#151716] underline-offset-4 transition-colors hover:underline"
            >
              <span>Read all case studies</span>
              <span aria-hidden className="inline-block transition-[translate] duration-300 group-hover/all:translate-x-1">
                →
              </span>
            </Link>
          </motion.div>

          {/* the quotes: a swipeable row on phones too */}
          <div ref={startAtFirstCard} className={`mt-0 sm:mt-4 ${PHONE_ROW} sm:grid-cols-2 md:grid-cols-3`}>
            {items.map((item, index) => {
              const logoSrc = logoForTestimonial(item, clients);
              return (
                <motion.figure
                  key={item.id || index}
                  initial={reduced ? false : "hidden"}
                  whileInView="shown"
                  viewport={{ once: true, margin: "-6%" }}
                  variants={FADE_UP}
                  custom={index}
                  // only the hover properties transition in CSS: a CSS transition on `transform`
                  // would lag behind the entrance animation that framer drives on it
                  className={`flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white p-6 transition-[translate,border-color,box-shadow] ${PHONE_ROW_ITEM} duration-300 will-change-[transform,opacity,filter] hover:-translate-y-0.5 hover:border-black/20 hover:shadow-md sm:p-7`}
                >
                  <blockquote className="text-[0.95rem] leading-relaxed text-[#151716]/85">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>

                  <div className="mt-7">
                    <figcaption className="flex items-center gap-3">
                      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-black/[0.08] bg-white">
                        {logoSrc ? (
                          <Image
                            src={logoSrc}
                            alt={item.author}
                            fill
                            sizes="40px"
                            className="object-contain p-1.5"
                          />
                        ) : (
                          <span aria-hidden className="text-xs font-semibold text-[#151716]">
                            {initials(item.author)}
                          </span>
                        )}
                      </span>
                      <div className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-[#151716]">
                          {item.author}
                        </span>
                        {item.role && (
                          <span className="block truncate text-xs text-[#151716]/55">
                            {item.role}
                          </span>
                        )}
                      </div>
                    </figcaption>

                    <Link
                      href={caseHrefFor(item)}
                      className="-mx-1 -mb-2.5 mt-2.5 inline-block px-1 py-2.5 text-xs font-medium text-[#151716]/80 underline-offset-4 transition-colors hover:text-[#151716] hover:underline"
                    >
                      Read the case
                    </Link>
                  </div>
                </motion.figure>
              );
            })}
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/**
 * Client Testimonials Showcase Section:
 * Placed right below HomeClients and above the dark Global Presence map section.
 * Reads live quotes from `/api/admin/clients` (`clients.testimonials`) with default fallbacks.
 */
export default function HomeTestimonials() {
  const clientsData = useClientsData();
  const sectionsConfig = useSectionsConfig();

  const clients = useMemo(() => clientsData?.clients ?? [], [clientsData]);

  if (sectionsConfig["client-testimonials"] === false) return null;

  const cmsTestimonials = (clientsData?.testimonials ?? []).filter(
    (item) => item.quote.trim() && item.author.trim(),
  );
  const items = cmsTestimonials.length > 0 ? cmsTestimonials : DEFAULT_TESTIMONIALS;

  return <HomeTestimonialsContent items={items} clients={clients} />;
}
