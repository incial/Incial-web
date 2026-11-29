import Image from "next/image";
import Link from "next/link";
import LiquidButton from "@/components/ui/LiquidButton";
import { INTRO, INTRO_TAGLINE, JOIN_POINTS, LT_COLORS, MASCOTS, type CharacterName } from "./content";
import Reveal from "./Reveal";

/** The crew on the card, one per track, in a 2 × 2 grid (the order of the tracks below). */
const CREW: ReadonlyArray<CharacterName> = ["designer", "coder", "marketer", "maker"];

/**
 * The opening: the promise in large type on the left, the four-track crew on a lime card on the
 * right, and the three ways in underneath, between hairlines.
 */
export default function HeroSection() {
  return (
    <section data-tone="light" className="relative px-5 pb-[clamp(4rem,8vw,7rem)] pt-[clamp(7rem,14vw,10rem)] sm:px-8 lg:px-12">
      <div className="mx-auto grid max-w-[1280px] items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-3.5 py-1.5 text-xs font-medium text-black/60">
              <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: "#5fb820" }} />
              LearnTogether by Incial
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <h1 className="mt-7 max-w-[13ch] text-[clamp(3rem,1.4rem+6vw,6.6rem)] font-normal leading-[0.98] tracking-[-0.055em] text-[#151716]">
              Where skills are built{" "}
              <span className="relative inline-block whitespace-nowrap">
                <span
                  aria-hidden
                  className="absolute inset-x-[-0.06em] bottom-[0.08em] top-[0.52em] -z-0 rounded-[0.18em]"
                  style={{ background: LT_COLORS.lime }}
                />
                <span className="relative">together.</span>
              </span>
            </h1>
          </Reveal>
          <Reveal delay={0.12}>
            <p className="mt-8 max-w-[34rem] text-[clamp(1rem,0.9rem+0.35vw,1.2rem)] leading-relaxed text-black/60">
              <span className="text-black/85">{INTRO}</span> {INTRO_TAGLINE}
            </p>
          </Reveal>
          <Reveal delay={0.18}>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <LiquidButton href="/learn-together#tracks" variant="ink" className="px-7 py-3.5 text-sm">
                Explore the tracks <span aria-hidden>→</span>
              </LiquidButton>
              <Link
                href="/#contact"
                className="rounded-full border border-black/15 px-7 py-3.5 text-sm font-medium text-[#151716] transition-colors duration-300 hover:border-black/40 hover:bg-white focus-visible:bg-white"
              >
                Join a workshop
              </Link>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="lg:col-span-5">
          <div
            className="relative mx-auto aspect-[5/6] w-full max-w-[30rem] overflow-hidden rounded-[28px] shadow-[0_30px_70px_-34px_rgba(21,23,22,0.35)]"
            style={{ background: LT_COLORS.lime }}
          >
            {/* a faint graph-paper grid, the "workbench" the crew stands on */}
            <div
              aria-hidden
              className="absolute inset-0 opacity-[0.18]"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(21,23,22,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(21,23,22,0.5) 1px, transparent 1px)",
                backgroundSize: "32px 32px",
                maskImage: "radial-gradient(ellipse at 50% 40%, black 30%, transparent 75%)",
              }}
            />
            <div className="absolute inset-x-[6%] bottom-[5%] top-[13%] grid grid-cols-2 grid-rows-2 gap-x-[4%] gap-y-[2%]">
              {CREW.map((name, index) => (
                <div
                  key={name}
                  className="relative flex items-end justify-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2"
                >
                  <span aria-hidden className="absolute bottom-[3%] h-[8%] w-[62%] rounded-[50%] bg-black/15 blur-[6px]" />
                  <Image
                    src={MASCOTS[name].src}
                    alt={MASCOTS[name].alt}
                    width={600}
                    height={600}
                    priority={index < 2}
                    sizes="(max-width: 1024px) 40vw, 220px"
                    className="relative max-h-full w-auto object-contain"
                    draggable={false}
                  />
                </div>
              ))}
            </div>
            <p className="absolute left-5 top-5 rounded-full bg-[#151716] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-white">
              4 tracks · 1 crew
            </p>
          </div>
        </Reveal>
      </div>

      <ol className="mx-auto mt-[clamp(4rem,8vw,6.5rem)] grid max-w-[1280px] gap-px overflow-hidden rounded-[22px] bg-black/10 md:grid-cols-3">
        {JOIN_POINTS.map((point, index) => (
          <Reveal as="li" key={point.title} delay={index * 0.08} className="bg-[#f4f0e6] p-6 md:p-8">
            <span className="text-xs font-medium tabular-nums text-black/40">{`0${index + 1}`}</span>
            <h2 className="mt-6 text-[clamp(1.35rem,1.1rem+0.8vw,1.85rem)] font-normal tracking-[-0.04em] text-[#151716]">{point.title}</h2>
            <p className="mt-2 max-w-[30ch] text-[0.95rem] leading-relaxed text-black/60">{point.text}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
