"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FaRegEnvelope, FaWhatsapp } from "react-icons/fa";
import { Header, MenuFrame } from "@/components/layout";
import Footer from "@/components/layout/Footer";
import LiquidButton from "@/components/ui/LiquidButton";
import { useSiteContent } from "@/lib/useSiteContent";
import { useCurvedEdge } from "@/hooks/useCurvedEdge";
import { RISE } from "./PillarSections";
import { menuShift } from "@/lib/menuShift";

/** The open menu bar is black on these light pages (and its frame with it), as on the home page. */

/**
 * The close, on black: "Get your quote today." at full scale, the ways to reach us, then the footer.
 * It starts underneath the curved bottom of the white page above, so it shows through the corners.
 */
function QuoteCta() {
  const { contact } = useSiteContent();
  const reduced = Boolean(useReducedMotion());
  const pillClass =
    "group inline-flex items-center gap-2.5 rounded-full border border-white/25 px-6 py-3.5 text-[0.95rem] text-white transition-[translate,background-color] hover:-translate-y-0.5 hover:bg-white/10";
  const iconClass = "transition-[rotate,scale] duration-300 group-hover:-rotate-12 group-hover:scale-110";

  return (
    <section
      data-tone="dark"
      aria-labelledby="quote-heading"
      className="relative z-0 -mt-[min(14dvh,16vw)] bg-black px-6 pt-[calc(min(14dvh,16vw)+clamp(6rem,14vw,11rem))] text-white md:px-12"
    >
      <motion.div
        initial={reduced ? false : "hidden"}
        whileInView="shown"
        viewport={{ once: true, margin: "-10%" }}
        className="mx-auto flex min-h-[min(70dvh,44rem)] max-w-6xl flex-col items-center justify-center text-center"
      >
        <motion.h2
          id="quote-heading"
          variants={RISE}
          className="font-semibold leading-[0.92] tracking-[-0.055em]"
          style={{ fontSize: "clamp(3.4rem, 1.4rem + 8vw, 9.5rem)" }}
        >
          Get your quote today.
        </motion.h2>
        <motion.p variants={RISE} custom={0.1} className="mt-8 max-w-[40rem] text-[clamp(1.05rem,0.95rem+0.5vw,1.4rem)] leading-relaxed text-white/80">
          Tell us what you&apos;re working on. <span className="font-semibold text-white">We reply within 24 hours</span>, with a clear
          plan and an honest price.
        </motion.p>
        <motion.div variants={RISE} custom={0.18} className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <LiquidButton href="/#contact" variant="solid" className="px-9 py-4 text-[0.95rem]">
            Contact us <span aria-hidden>→</span>
          </LiquidButton>
          <a href={`mailto:${contact.email}`} className={pillClass}>
            <FaRegEnvelope aria-hidden className={iconClass} />
            {contact.email}
          </a>
          <a href={contact.whatsapp} target="_blank" rel="noopener noreferrer" className={pillClass}>
            <FaWhatsapp aria-hidden className={iconClass} />
            WhatsApp us
          </a>
        </motion.div>
      </motion.div>
      <div className="mt-[clamp(5rem,10vw,8rem)] pb-6">
        <Footer />
      </div>
    </section>
  );
}

/**
 * The frame shared by /services and the pillar pages: the header and menu (dark ink over light
 * sections, white over dark), the white page whose bottom rounds over the black close as it scrolls
 * up (as the home hero does), then "Get your quote today." with the footer.
 */
export default function ServicesShell({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);
  const curve = useCurvedEdge(pageRef);

  return (
    <div className="relative min-h-screen bg-white">
      <Header menuOpen={menuOpen} onToggleMenu={() => setMenuOpen((open) => !open)} />
      <MenuFrame open={menuOpen} />
      <motion.main
        animate={{ y: menuShift(menuOpen, "6.25rem") }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        onClick={() => menuOpen && setMenuOpen(false)}
        className={`relative z-30 origin-top overflow-x-clip bg-black text-[#151716] ${menuOpen ? "cursor-pointer" : ""}`}
      >
        <motion.div
          ref={pageRef}
          style={{ ["--curve" as string]: curve }}
          // overflow-clip: the sections inside have their own white backgrounds, which would otherwise
          // paint square corners over the curve (clip, unlike hidden, leaves sticky children working)
          className="relative z-10 overflow-clip bg-white [border-bottom-left-radius:50%_var(--curve)] [border-bottom-right-radius:50%_var(--curve)]"
        >
          {children}
        </motion.div>
        <QuoteCta />
      </motion.main>
    </div>
  );
}
