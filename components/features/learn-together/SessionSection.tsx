"use client";

import { useRef } from "react";
import Image from "@/components/ui/SiteImage";
import { gsap } from "gsap";
import type { LearnTogetherSession } from "@/lib/dataLoader";
import LiquidButton from "@/components/ui/LiquidButton";
import { Character } from "./Characters";
import { LT_COLORS } from "./content";
import { EASE_OUT, useSectionMotion } from "./useSectionMotion";

/**
 * Stands in for the session's picture when none is set: a tilted admission ticket in the page's
 * colours (a lime stub with the date and place, a perforated tear line, a "Save your seat" stub, a fine dot texture) with a
 * mascot peeking over its edge, so the card never reads as empty on the right.
 */
function SessionTicket({ session }: { session: LearnTogetherSession }) {
  return (
    <div data-session-reveal aria-hidden className="relative z-10 order-1 flex items-center justify-center pb-4 pt-20 lg:order-2 lg:py-0">
      <div className="relative w-full max-w-[24rem] rotate-[-4deg] transition-transform duration-500 hover:rotate-[-1deg]">
        <Character name="coder" className="absolute -top-[4.4rem] right-6 w-24 rotate-6 md:-top-[5.2rem] md:w-28" />
        <div
          className="relative flex overflow-hidden rounded-[1.4rem] text-[#151716] shadow-[0_30px_60px_-24px_rgba(0,0,0,0.7)]"
          style={{ background: LT_COLORS.lime }}
        >
          <div className="pointer-events-none absolute inset-0 opacity-[0.16] [background-image:radial-gradient(#151716_1px,transparent_1.2px)] [background-size:12px_12px]" />
          <div className="relative flex-1 p-6 md:p-7">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.24em] text-black/55">LearnTogether · Admit one</p>
            <p className="mt-4 text-[clamp(1.5rem,1.1rem+1.4vw,2.1rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
              {session.date || "Dates soon"}
            </p>
            {session.location && <p className="mt-2 text-sm leading-snug text-black/65">{session.location}</p>}
          </div>
          <div className="relative w-px border-l-2 border-dashed border-black/25">
            <span className="absolute -left-[0.8rem] -top-[0.8rem] h-6 w-6 rounded-full" style={{ background: LT_COLORS.ink }} />
            <span className="absolute -bottom-[0.8rem] -left-[0.8rem] h-6 w-6 rounded-full" style={{ background: LT_COLORS.ink }} />
          </div>
          <div className="relative flex w-[5.5rem] flex-col items-center justify-center gap-2 p-4" style={{ background: LT_COLORS.sun }}>
            <span className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-black/55 [writing-mode:vertical-rl] rotate-180">
              Save your seat
            </span>
            <span className="text-2xl" aria-hidden>
              ★
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * The session open for sign-ups right now: a dark card with a pulsing "Registrations open" tag,
 * the session's name, when and where, a short line and the Register button, which opens the
 * registration page set in the admin (outside links in a new tab). An optional picture sits beside
 * the words on wide screens and above them on phones; without one a ticket illustration stands in.
 */
export default function SessionSection({ session }: { session: LearnTogetherSession }) {
  const ref = useRef<HTMLElement>(null);

  useSectionMotion(ref, ({ root }) => {
    gsap.from("[data-session-card]", { y: 70, scale: 0.97, opacity: 0, duration: 1.1, ease: EASE_OUT, scrollTrigger: { trigger: root, start: "top 85%" } });
    gsap.from("[data-session-reveal]", { y: 30, opacity: 0, duration: 0.9, ease: EASE_OUT, stagger: 0.08, scrollTrigger: { trigger: root, start: "top 78%" } });
  });

  const details = [session.date, session.location].filter(Boolean);

  return (
    <section ref={ref} id="current-session" aria-labelledby="session-heading" className="relative px-3 py-[clamp(2.5rem,6vw,5rem)] sm:px-5 md:px-6">
      <div
        data-session-card
        className="relative mx-auto grid max-w-[1500px] gap-8 overflow-hidden rounded-[2rem] px-6 py-10 text-white md:rounded-[2.5rem] md:px-14 md:py-16 lg:grid-cols-[1.25fr_1fr] lg:items-center"
        style={{ background: LT_COLORS.ink }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-25 blur-3xl"
          style={{ background: LT_COLORS.lime }}
        />
        <div className="relative z-10 order-2 lg:order-1">
          <p
            data-session-reveal
            className="inline-flex items-center gap-2.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-white/80"
          >
            <span className="relative flex h-2 w-2">
              <span
                className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-70 motion-reduce:animate-none"
                style={{ background: LT_COLORS.lime }}
              />
              <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: LT_COLORS.lime }} />
            </span>
            Registrations open
          </p>
          <h2
            id="session-heading"
            data-session-reveal
            className="mt-5 text-balance text-[clamp(2rem,1.2rem+3.4vw,4.4rem)] font-semibold leading-[1] tracking-[-0.05em]"
          >
            {session.title}
          </h2>
          {details.length > 0 && (
            <ul data-session-reveal className="mt-5 flex flex-wrap gap-2">
              {details.map((detail) => (
                <li key={detail} className="rounded-full bg-white/10 px-3.5 py-1.5 text-sm text-white/85">
                  {detail}
                </li>
              ))}
            </ul>
          )}
          {session.text && (
            <p data-session-reveal className="mt-5 max-w-[34rem] text-[clamp(1rem,0.92rem+0.35vw,1.2rem)] leading-snug text-white/65">
              {session.text}
            </p>
          )}
          <div data-session-reveal className="mt-8">
            <LiquidButton href={session.url} variant="solid" className="px-8 py-4 text-sm">
              {session.buttonLabel || "Register now"} <span aria-hidden>→</span>
            </LiquidButton>
          </div>
        </div>
        {session.img ? (
          <div data-session-reveal className="relative z-10 order-1 aspect-[4/3] overflow-hidden rounded-[1.25rem] lg:order-2 lg:rounded-[1.75rem]">
            <Image src={session.img} alt={session.title} fill sizes="(min-width: 1024px) 40vw, 92vw" className="object-cover" />
          </div>
        ) : (
          <SessionTicket session={session} />
        )}
      </div>
    </section>
  );
}
