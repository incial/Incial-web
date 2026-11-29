import Image from "next/image";
import type { LearnTogetherSession } from "@/lib/dataLoader";
import LiquidButton from "@/components/ui/LiquidButton";
import { LT_COLORS } from "./content";
import Reveal from "./Reveal";

/** The session open for sign-ups right now (set in the admin), as one card near the top. */
export default function SessionSection({ session }: { session: LearnTogetherSession }) {
  const details = [session.date, session.location].filter(Boolean);
  return (
    <section data-tone="light" aria-labelledby="lt-session" className="px-5 pb-[clamp(4rem,8vw,7rem)] sm:px-8 lg:px-12">
      <Reveal className="mx-auto max-w-[1280px]">
        <div className="grid overflow-hidden rounded-[28px] bg-white shadow-[0_14px_40px_-28px_rgba(21,23,22,0.28)] ring-1 ring-black/[0.05] md:grid-cols-[1.3fr_1fr]">
          <div className="p-7 md:p-12">
            <p className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-black/50">
              <span aria-hidden className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#5fb820] opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#5fb820]" />
              </span>
              Open for registration
            </p>
            <h2 id="lt-session" className="mt-5 max-w-[18ch] text-[clamp(1.9rem,1.2rem+2.2vw,3rem)] font-normal leading-[1.04] tracking-[-0.045em]">
              {session.title}
            </h2>
            {details.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2">
                {details.map((detail, index) => (
                  <li key={`${index}-${detail}`}className="rounded-full bg-black/[0.05] px-3.5 py-1.5 text-sm text-black/70">
                    {detail}
                  </li>
                ))}
              </ul>
            )}
            {session.text && <p className="mt-6 max-w-[34rem] leading-relaxed text-black/60">{session.text}</p>}
            <LiquidButton href={session.url} variant="ink" className="mt-8 px-7 py-3.5 text-sm">
              {session.buttonLabel || "Register now"} <span aria-hidden>→</span>
            </LiquidButton>
          </div>
          <div className="relative min-h-[14rem]" style={{ background: LT_COLORS.lime }}>
            {session.img ? (
              <Image src={session.img} alt="" fill sizes="(max-width: 768px) 100vw, 40vw" className="object-cover" />
            ) : (
              <Image
                src="/images/learn-together/mascot-coder.webp"
                alt=""
                width={600}
                height={600}
                sizes="(max-width: 768px) 60vw, 320px"
                className="absolute bottom-0 left-1/2 h-auto w-[62%] max-w-[20rem] -translate-x-1/2"
              />
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
