"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { SERVICE_PILLARS, type ServicePillar } from "@/lib/servicePillars";
import { PILLAR_ICONS } from "./pillarIcons";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Rises into place; `custom` is the delay in seconds. */
export const RISE: Variants = {
  hidden: { opacity: 0, y: 24 },
  shown: (delay: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE, delay } }),
};

const CARD =
  "rounded-[22px] bg-white ring-1 ring-black/[0.05] shadow-[0_14px_40px_-28px_rgba(21,23,22,0.28)] transition-[translate,box-shadow] duration-500";
const SECTION_HEADING = "font-normal leading-[1.04] tracking-[-0.045em] text-[clamp(2.2rem,1.2rem+3.4vw,4.25rem)]";

/** Fades its children up as the block enters the screen (instant for reduced motion). */
function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const reduced = Boolean(useReducedMotion());
  return (
    <motion.div initial={reduced ? false : "hidden"} whileInView="shown" viewport={{ once: true, margin: "-10%" }} className={className}>
      {children}
    </motion.div>
  );
}

const pad = (index: number) => `${String(index + 1).padStart(2, "0")}.`;

/** What the pillar offers: numbered cards, each with a name and a line on what it includes. */
export function PillarOfferings({ pillar }: { pillar: ServicePillar }) {
  return (
    <section data-tone="light" aria-labelledby="offerings-heading" className="bg-white px-6 py-[clamp(4rem,9vw,7rem)] md:px-12">
      <Reveal className="mx-auto max-w-[1280px]">
        <motion.h2 id="offerings-heading" variants={RISE} className={SECTION_HEADING}>
          What we offer
        </motion.h2>
        <div className="mt-[clamp(2rem,5vw,3.5rem)] grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pillar.offerings.map((offering, index) => (
            <motion.article key={offering.name} variants={RISE} custom={0.08 + index * 0.06} className={`${CARD} flex min-h-[15rem] flex-col p-7 hover:-translate-y-1`}>
              <span aria-hidden className="text-[clamp(2.75rem,4vw,3.75rem)] font-light leading-none tracking-[-0.05em] text-[#151716]/[0.08]">
                {pad(index)}
              </span>
              <h3 className="mt-auto pt-8 text-[1.3rem] font-normal tracking-[-0.025em] text-[#151716]">{offering.name}</h3>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-[#151716]/60">{offering.description}</p>
            </motion.article>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

/** How the work runs (four steps on a hairline) and the tools it uses. */
export function PillarProcess({ pillar }: { pillar: ServicePillar }) {
  return (
    <section data-tone="light" aria-labelledby="process-heading" className="bg-white px-6 pb-[clamp(4rem,9vw,7rem)] md:px-12">
      <Reveal className="mx-auto max-w-[1280px]">
        <motion.h2 id="process-heading" variants={RISE} className={SECTION_HEADING}>
          How we work
        </motion.h2>
        <ol className="mt-[clamp(2rem,5vw,3.5rem)] grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {pillar.process.map((step, index) => (
            <motion.li key={step.title} variants={RISE} custom={0.08 + index * 0.06} className="border-t border-black/[0.1] pt-5">
              <span className="text-sm tabular-nums text-[#151716]/40">{pad(index)}</span>
              <h3 className="mt-3 text-[1.2rem] font-normal tracking-[-0.02em] text-[#151716]">{step.title}</h3>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-[#151716]/60">{step.description}</p>
            </motion.li>
          ))}
        </ol>

        <motion.div variants={RISE} custom={0.2} className="mt-[clamp(3.5rem,7vw,5.5rem)] grid gap-6 md:grid-cols-[1fr_2fr] md:gap-12">
          <h3 className="text-[1.3rem] font-normal tracking-[-0.025em] text-[#151716]">Tools we work with</h3>
          <ul className="flex flex-wrap gap-x-8 gap-y-3 text-[1.05rem] text-[#151716]/70">
            {pillar.stack.map((tool) => (
              <li key={tool}>{tool}</li>
            ))}
          </ul>
        </motion.div>
      </Reveal>
    </section>
  );
}

/** Case studies that show this pillar's work, and the other three pillars. */
export function PillarMore({ pillar }: { pillar: ServicePillar }) {
  const others = SERVICE_PILLARS.filter((other) => other.slug !== pillar.slug);
  return (
    <section data-tone="light" aria-labelledby="work-heading" className="bg-white px-6 pb-[clamp(5rem,10vw,8rem)] md:px-12">
      <Reveal className="mx-auto max-w-[1280px]">
        <motion.h2 id="work-heading" variants={RISE} className={SECTION_HEADING}>
          See it in our work
        </motion.h2>
        <div className="mt-[clamp(2rem,5vw,3.5rem)] grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pillar.work.map((item, index) => (
            <motion.div key={item.slug + item.scope} variants={RISE} custom={0.08 + index * 0.06}>
              <Link href={`/case-studies/${item.slug}`} className={`${CARD} group flex items-end justify-between gap-4 p-7 hover:-translate-y-1`}>
                <span>
                  <span className="block text-[1.3rem] tracking-[-0.025em] text-[#151716]">{item.client}</span>
                  <span className="mt-1 block text-sm text-[#151716]/55">{item.scope}</span>
                </span>
                <span aria-hidden className="text-[#151716]/60 transition-[translate] duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </motion.div>
          ))}
        </div>

        <motion.h2 variants={RISE} custom={0.15} className="mt-[clamp(4rem,8vw,6rem)] text-[1.3rem] font-normal tracking-[-0.025em] text-[#151716]">
          Explore our other services
        </motion.h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          {others.map((other, index) => {
            const Icon = PILLAR_ICONS[other.slug];
            return (
              <motion.div key={other.slug} variants={RISE} custom={0.2 + index * 0.06}>
                <Link href={`/services/${other.slug}`} className={`${CARD} group flex items-center gap-4 p-6 hover:-translate-y-1`}>
                  <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.65rem] bg-[#151716]/[0.05] text-[#151716]">
                    <Icon className="h-4 w-4" strokeWidth={1.8} />
                  </span>
                  <span className="flex-1 text-[1.05rem] text-[#151716]">{other.label}</span>
                  <span aria-hidden className="text-[#151716]/50 transition-[translate] duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </Reveal>
    </section>
  );
}
