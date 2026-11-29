import { APPROACH_TEXT, APPROACH_TRAITS } from "./content";
import Reveal from "./Reveal";

/** Why LearnTogether exists, and the four traits every session keeps. */
export default function ApproachSection() {
  return (
    <section data-tone="light" aria-labelledby="lt-approach" className="px-5 py-[clamp(5rem,10vw,8rem)] sm:px-8 lg:px-12">
      <div className="mx-auto grid max-w-[1280px] gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Reveal>
            <h2 id="lt-approach" className="text-[clamp(2.6rem,1.2rem+5vw,5.5rem)] font-normal leading-[1.02] tracking-[-0.05em]">
              Our approach.
            </h2>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="mt-8 max-w-[30rem] text-[clamp(0.95rem,0.88rem+0.3vw,1.1rem)] leading-relaxed text-black/85">{APPROACH_TEXT[0]}</p>
            <p className="mt-4 max-w-[30rem] text-[clamp(0.95rem,0.88rem+0.3vw,1.1rem)] leading-relaxed text-black/60">{APPROACH_TEXT[1]}</p>
          </Reveal>
        </div>

        <dl className="lg:col-span-6 lg:col-start-7">
          {APPROACH_TRAITS.map((trait, index) => (
            <Reveal
              key={trait.label}
              delay={index * 0.06}
              className="grid gap-2 border-t border-black/10 py-6 last:border-b sm:grid-cols-[12rem_1fr] sm:gap-8"
            >
              <dt className="text-[clamp(1.25rem,1.1rem+0.5vw,1.6rem)] font-normal tracking-[-0.04em]">{trait.label}</dt>
              <dd className="leading-relaxed text-black/60">{trait.note}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
