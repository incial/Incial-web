import Image from "next/image";
import Link from "next/link";
import type { LearnTogetherCommunity } from "@/lib/dataLoader";
import LiquidButton from "@/components/ui/LiquidButton";
import { CLOSING_TEXT, MASCOTS } from "./content";
import Reveal from "./Reveal";

/** The invitation on the black stage, with the community link from the admin when there is one. */
export default function ClosingSection({ community }: { community: LearnTogetherCommunity | null }) {
  const hasCommunity = Boolean(community?.title && community.url);
  return (
    <section data-tone="dark" aria-labelledby="lt-closing" className="px-2 pb-2 sm:px-3 sm:pb-3">
      <div className="relative overflow-hidden rounded-[clamp(1.75rem,4vw,3rem)] bg-black px-5 py-[clamp(5rem,10vw,8rem)] text-white sm:px-8 lg:px-12">
        <div className="relative z-10 mx-auto max-w-[1280px]">
          <Reveal>
            <h2 id="lt-closing" className="max-w-[12ch] text-[clamp(3rem,1.4rem+6vw,6.6rem)] font-normal leading-[0.98] tracking-[-0.055em]">
              Start building <em className="font-normal text-[#b8ef5a]">with us.</em>
            </h2>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="mt-8 max-w-[30rem] text-[clamp(0.95rem,0.88rem+0.3vw,1.1rem)] leading-relaxed text-white/65">
              {hasCommunity && community ? community.text || CLOSING_TEXT : CLOSING_TEXT}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <LiquidButton href={hasCommunity && community ? community.url : "/#contact"} variant="solid" className="px-7 py-3.5 text-sm">
                {hasCommunity && community ? community.buttonLabel || community.title : "Join a workshop"} <span aria-hidden>→</span>
              </LiquidButton>
              <Link
                href="/learn-together#tracks"
                className="rounded-full border border-white/25 px-7 py-3.5 text-sm font-medium text-white transition-colors duration-300 hover:border-white/60 hover:bg-white/10"
              >
                See the tracks
              </Link>
            </div>
          </Reveal>
        </div>
        <Image
          src={MASCOTS.maker.src}
          alt=""
          width={600}
          height={600}
          sizes="(max-width: 768px) 50vw, 380px"
          className="pointer-events-none absolute -bottom-[4%] right-[4%] hidden w-[min(34vw,24rem)] md:block"
        />
      </div>
    </section>
  );
}
