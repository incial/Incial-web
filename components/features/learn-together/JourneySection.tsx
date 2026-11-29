import { JOURNEY } from "./content";
import Reveal from "./Reveal";

/** The four-step journey every track follows, on the black stage. */
export default function JourneySection() {
  return (
    <section
      data-tone="dark"
      aria-labelledby="lt-journey"
      className="mx-2 rounded-[clamp(1.75rem,4vw,3rem)] bg-black px-5 py-[clamp(5rem,10vw,8rem)] text-white sm:mx-3 sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-[1280px]">
        <Reveal>
          <h2 id="lt-journey" className="max-w-[16ch] text-[clamp(2.6rem,1.2rem+5vw,5.5rem)] font-normal leading-[1.04] tracking-[-0.05em]">
            We don&apos;t list sessions. <em className="font-normal text-[#b8ef5a]">We design journeys.</em>
          </h2>
        </Reveal>

        <ol className="mt-[clamp(3rem,7vw,5.5rem)] grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {JOURNEY.map((step, index) => (
            <Reveal as="li" key={step.title} delay={index * 0.08} className="border-t border-white/15 pt-6">
              <div className="flex items-center gap-3">
                <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: step.color }} />
                <span className="text-xs font-medium tabular-nums text-white/45">{`Step 0${index + 1}`}</span>
              </div>
              <h3 className="mt-8 text-[clamp(1.9rem,1.4rem+1.4vw,2.8rem)] font-normal tracking-[-0.045em]">{step.title}</h3>
              <p className="mt-3 max-w-[28ch] leading-relaxed text-white/60">{step.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
