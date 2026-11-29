"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import CardVideo from "@/components/features/home/CardVideo";
import { breadcrumbJsonLd } from "@/lib/seo";
import { SERVICE_PILLARS, type ServicePillar } from "@/lib/servicePillars";
import { PILLAR_ICONS } from "./pillarIcons";
import { PillarMore, PillarOfferings, PillarProcess, RISE } from "./PillarSections";
import ServicesShell from "./ServicesShell";

/** The opening: back link, the pillar's name, its headline and intro, then its film across the page. */
function PillarHero({ pillar }: { pillar: ServicePillar }) {
  const reduced = Boolean(useReducedMotion());
  const Icon = PILLAR_ICONS[pillar.slug];
  const number = `${String(SERVICE_PILLARS.findIndex((item) => item.slug === pillar.slug) + 1).padStart(2, "0")}`;

  return (
    <section data-tone="light" aria-labelledby="pillar-heading" className="bg-white px-6 pb-[clamp(3rem,7vw,5rem)] pt-[clamp(7.5rem,14vw,10rem)] md:px-12">
      <motion.div initial={reduced ? false : "hidden"} animate="shown" className="mx-auto max-w-[1280px]">
        <motion.div variants={RISE}>
          {/* where this page sits on the site, as structured data for search results */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: breadcrumbJsonLd(
                [
                  { label: "Home", href: "/" },
                  { label: `${pillar.label} services`, href: `/services/${pillar.slug}` },
                ],
                `/services/${pillar.slug}`,
              ),
            }}
          />
          <Link href="/#what-we-do" className="group inline-flex items-center gap-2 text-sm text-[#151716]/55 transition-colors hover:text-[#151716]">
            <span aria-hidden className="inline-block transition-[translate] duration-300 group-hover:-translate-x-1">←</span>
            All services
          </Link>
        </motion.div>

        <div className="mt-[clamp(2rem,5vw,3.5rem)] grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-start md:gap-12">
          <div>
            <motion.p variants={RISE} custom={0.05} className="flex items-center gap-3 text-sm text-[#151716]/55">
              <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-[0.6rem] bg-[#151716] text-white">
                <Icon className="h-4 w-4" strokeWidth={1.8} />
              </span>
              <span className="tabular-nums">{number}</span>
              <span>{pillar.label}</span>
            </motion.p>
            <motion.h1
              id="pillar-heading"
              variants={RISE}
              custom={0.1}
              className="mt-6 max-w-[16ch] font-normal leading-[1.02] tracking-[-0.045em] text-[#151716]"
              style={{ fontSize: "clamp(2.6rem, 1.2rem + 4.8vw, 6rem)" }}
            >
              {pillar.headline}
            </motion.h1>
          </div>
          <motion.p
            variants={RISE}
            custom={0.18}
            className="max-w-[30rem] text-[clamp(1rem,0.9rem+0.35vw,1.2rem)] leading-relaxed text-[#151716]/65 md:justify-self-end md:pt-[5.25rem]"
          >
            {pillar.intro}
          </motion.p>
        </div>

        <motion.div
          variants={RISE}
          custom={0.26}
          className="relative mt-[clamp(2.5rem,6vw,4.5rem)] aspect-[16/10] overflow-hidden rounded-[22px] bg-[#151716] sm:aspect-[21/9]"
        >
          <CardVideo src={pillar.videoSrc} poster={pillar.imageSrc} alt={pillar.imageAlt} sizes="(max-width: 1280px) 100vw, 1280px" className="object-cover" position={pillar.objectPosition} />
        </motion.div>
      </motion.div>
    </section>
  );
}

/**
 * A service pillar's own page, in the home page's light style: the hero and film, what we offer,
 * how we work and the tools we use, related case studies and the other pillars, then the shared
 * quote close.
 */
export default function PillarPage({ pillar }: { pillar: ServicePillar }) {
  return (
    <ServicesShell>
      <PillarHero pillar={pillar} />
      <PillarOfferings pillar={pillar} />
      <PillarProcess pillar={pillar} />
      <PillarMore pillar={pillar} />
    </ServicesShell>
  );
}
