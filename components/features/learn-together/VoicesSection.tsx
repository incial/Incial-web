import Image from "next/image";
import type { LearnTogetherTestimonial } from "@/lib/dataLoader";
import Reveal from "./Reveal";

/** What learners say (set in the admin): the first quote large, the rest as cards. */
export default function VoicesSection({ items }: { items: LearnTogetherTestimonial[] }) {
  const [lead, ...rest] = items;
  return (
    <section data-tone="light" aria-labelledby="lt-voices" className="bg-white px-5 py-[clamp(5rem,10vw,8rem)] sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1280px]">
        <Reveal>
          <h2 id="lt-voices" className="text-[11px] font-medium uppercase tracking-[0.2em] text-black/50">
            From the learners
          </h2>
        </Reveal>
        <Reveal delay={0.06}>
          <figure className="mt-8">
            <blockquote className="max-w-[24ch] text-[clamp(1.9rem,1.1rem+2.8vw,3.8rem)] font-normal leading-[1.08] tracking-[-0.045em]">
              &ldquo;{lead.quote}&rdquo;
            </blockquote>
            <Person item={lead} className="mt-8" />
          </figure>
        </Reveal>

        {rest.length > 0 && (
          <ul className={`mt-[clamp(3rem,6vw,5rem)] grid gap-4 md:grid-cols-2 ${rest.length % 3 === 0 ? "lg:grid-cols-3" : ""}`}>
            {rest.map((item, index) => (
              <Reveal as="li" key={`${item.id}-${index}`} delay={(index % 3) * 0.06}>
                <figure className="flex h-full flex-col justify-between gap-8 rounded-[22px] bg-[#f4f0e6] p-6 md:p-7">
                  <blockquote className="leading-relaxed text-black/80">&ldquo;{item.quote}&rdquo;</blockquote>
                  <Person item={item} />
                </figure>
              </Reveal>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function Person({ item, className = "" }: { item: LearnTogetherTestimonial; className?: string }) {
  return (
    <figcaption className={`flex items-center gap-3 ${className}`}>
      {item.img ? (
        <Image src={item.img} alt="" width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
      ) : (
        <span aria-hidden className="flex h-11 w-11 items-center justify-center rounded-full bg-[#b8ef5a] text-sm font-medium">
          {item.name.charAt(0)}
        </span>
      )}
      <span className="text-sm">
        <span className="block font-medium text-[#151716]">{item.name}</span>
        {item.role && <span className="block text-black/55">{item.role}</span>}
      </span>
    </figcaption>
  );
}
