import Image from "next/image";
import { CURIOSITY_LINES, EXPLORE, MASCOTS } from "./content";
import Reveal from "./Reveal";

/** The four tracks, one card each with its own crew member. */
export default function TracksSection() {
  return (
    <section id="tracks" data-tone="light" aria-labelledby="lt-tracks" className="scroll-mt-24 px-5 py-[clamp(4rem,9vw,8rem)] sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1280px]">
        <div className="grid gap-8 md:grid-cols-2 md:items-end">
          <Reveal>
            <h2 id="lt-tracks" className="max-w-[14ch] text-[clamp(2.6rem,1.2rem+5vw,5.5rem)] font-normal leading-[1.02] tracking-[-0.05em]">
              Four tracks. One way to learn.
            </h2>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="max-w-[30rem] text-[clamp(0.95rem,0.88rem+0.3vw,1.1rem)] leading-relaxed text-black/60 md:ml-auto">
              <span className="text-black/85">{CURIOSITY_LINES[0]} {CURIOSITY_LINES[1]}</span> {CURIOSITY_LINES[2]} Pick the
              craft that pulls you in; you will work next to all four.
            </p>
          </Reveal>
        </div>

        <ul className="mt-[clamp(3rem,6vw,5rem)] grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {EXPLORE.map((track, index) => (
            <Reveal as="li" key={track.title} delay={index * 0.07}>
              <article
                className="group relative flex h-full min-h-[21rem] flex-col sm:min-h-[25rem] overflow-hidden rounded-[22px] p-6 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5"
                style={{ background: track.color }}
              >
                <span className="text-xs font-medium tabular-nums text-black/45">{`0${index + 1} / 04`}</span>
                <div className="relative mx-auto mt-2 w-[62%] flex-1 sm:w-[78%]">
                  <Image
                    src={MASCOTS[track.character].src}
                    alt={MASCOTS[track.character].alt}
                    width={600}
                    height={600}
                    sizes="(max-width: 640px) 70vw, (max-width: 1024px) 35vw, 240px"
                    className="h-auto w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-rotate-2 group-hover:scale-[1.04]"
                  />
                </div>
                <h3 className="mt-4 text-[clamp(1.5rem,1.2rem+0.8vw,2rem)] font-normal tracking-[-0.045em] text-[#151716]">{track.title}</h3>
                <p className="mt-1.5 text-[0.93rem] leading-snug text-black/65">{track.text}</p>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
