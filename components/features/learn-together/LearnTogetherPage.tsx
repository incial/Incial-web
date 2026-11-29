"use client";

import { useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import { Footer, Header, MenuFrame } from "@/components/layout";
import { LT_COLORS } from "./content";
import HeroSection from "./HeroSection";
import SessionSection from "./SessionSection";
import TracksSection from "./TracksSection";
import JourneySection from "./JourneySection";
import ApproachSection from "./ApproachSection";
import ProofSection from "./ProofSection";
import GallerySection from "./GallerySection";
import VoicesSection from "./VoicesSection";
import ClosingSection from "./ClosingSection";
import { useLearnTogetherContent } from "./useLearnTogetherContent";

/** The open menu and the surround round the page take black, as on the rest of the site. */
const MENU_TONE = {
  "--stage-menu-bg": "#000000",
  "--stage-menu-ink": LT_COLORS.lime,
  "--stage-frame": "#000000",
} as CSSProperties;

/**
 * LearnTogether: one editorial page on warm paper, in the site's type and spacing, with the
 * illustrated crew as its one playful note. The fixed story (tracks, journey, approach) is in
 * content.ts; the admin-edited parts (session, numbers, events, photos, quotes, community link)
 * appear once loaded and only when they have entries. One layout serves every screen size.
 */
export default function LearnTogetherPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const content = useLearnTogetherContent();
  const session = content?.session;
  const showSession = Boolean(session && session.enabled !== false && session.title && session.url);

  return (
    <div className="relative min-h-screen bg-black" style={MENU_TONE}>
      <Header menuOpen={menuOpen} onToggleMenu={() => setMenuOpen((open) => !open)} />
      <MenuFrame open={menuOpen} />

      <motion.div
        animate={{ y: menuOpen ? 100 : 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        onClick={() => menuOpen && setMenuOpen(false)}
        className={`relative origin-top overflow-x-clip text-[#151716] ${menuOpen ? "cursor-pointer" : ""}`}
        style={{ zIndex: 30, background: LT_COLORS.paper }}
      >
        <main>
          <HeroSection />
          {showSession && session && <SessionSection session={session} />}
          <TracksSection />
          <JourneySection />
          <ApproachSection />
          {content && <ProofSection stats={content.stats} events={content.events} />}
          {content && content.gallery.length > 0 && <GallerySection photos={content.gallery} />}
          {content && content.testimonials.length > 0 && <VoicesSection items={content.testimonials} />}
          <ClosingSection community={content?.community ?? null} />
        </main>

        <div className="bg-black pb-4 pt-8 text-white">
          <div className="mx-auto max-w-[1431px] px-5 sm:px-8 lg:px-12">
            <Footer />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
