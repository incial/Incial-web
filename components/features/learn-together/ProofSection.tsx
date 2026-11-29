import Image from "next/image";
import type { LearnTogetherEvent, Stat } from "@/lib/dataLoader";
import Reveal from "./Reveal";

interface ProofSectionProps {
  stats: Stat[];
  events: LearnTogetherEvent[];
}

/** What has happened so far (set in the admin): the numbers, then the past events as an index. */
export default function ProofSection({ stats, events }: ProofSectionProps) {
  if (stats.length === 0 && events.length === 0) return null;
  return (
    <section id="events" data-tone="light" aria-labelledby="lt-proof" className="scroll-mt-24 px-5 py-[clamp(5rem,10vw,8rem)] sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1280px]">
        <Reveal>
          <h2 id="lt-proof" className="max-w-[14ch] text-[clamp(2.6rem,1.2rem+5vw,5.5rem)] font-normal leading-[1.02] tracking-[-0.05em]">
            Built so far.
          </h2>
        </Reveal>

        {stats.length > 0 && (
          <dl className="mt-[clamp(2.5rem,5vw,4rem)] grid grid-cols-2 gap-px overflow-hidden rounded-[22px] bg-black/10 lg:grid-cols-4">
            {stats.map((stat, index) => (
              <Reveal key={`${stat.id}-${index}`} delay={index * 0.06} className="flex flex-col-reverse bg-white p-6 md:p-8">
                <dt className="mt-2 text-sm text-black/55">{stat.label}</dt>
                <dd className="text-[clamp(2.4rem,1.6rem+2.6vw,4.2rem)] font-light leading-none tracking-[-0.05em]">{stat.value}</dd>
              </Reveal>
            ))}
          </dl>
        )}

        {events.length > 0 && (
          <ul className="mt-[clamp(3rem,6vw,5rem)]">
            {events.map((event, index) => (
              <Reveal
                as="li"
                key={`${event.id}-${index}`}
                delay={index * 0.05}
                className="group grid gap-5 border-t border-black/10 py-7 last:border-b md:grid-cols-[13rem_1fr_auto] md:items-center md:gap-10"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-black/[0.06]">
                  {event.img && (
                    <Image
                      src={event.img}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 100vw, 208px"
                      className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
                    />
                  )}
                </div>
                <div>
                  <h3 className="text-[clamp(1.4rem,1.1rem+1vw,2.1rem)] font-normal tracking-[-0.045em]">{event.title}</h3>
                  {event.summary && <p className="mt-2 max-w-[52ch] leading-relaxed text-black/60">{event.summary}</p>}
                </div>
                <p className="text-sm text-black/55 md:text-right">
                  {event.date && <span className="block text-black/80">{event.date}</span>}
                  {event.location && <span className="block">{event.location}</span>}
                </p>
              </Reveal>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
