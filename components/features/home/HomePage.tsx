"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { Header, MenuFrame } from "@/components/layout";
import HomeClients from "./HomeClients";
import HomeContact from "./HomeContact";
import HomeFutureNetwork from "./HomeFutureNetwork";
import HomeGlobalPresence from "./HomeGlobalPresence";
import HomeHero from "./HomeHero";
import HomeIntro from "./HomeIntro";
import HomeServicePillars from "./HomeServicePillars";
import HomeStatement from "./HomeStatement";
import HomeTestimonials from "./HomeTestimonials";

/** The open menu bar is black on the home page (and its frame with it). */
const noopSubscribe = () => () => {};
let landingHash: string | null = null;
/** The hash the page was opened with, kept from the first read (later menu jumps change it). */
function readLandingHash(): string {
  if (landingHash === null) landingHash = window.location.hash.replace("#", "");
  return landingHash;
}

/**
 * The home page: the intro on black (the words and the rising globe over the shader), the light
 * logo hero (its bottom curving away as it scrolls), the editorial client introduction, the black
 * statement that lights up as it scrolls, the remaining services detail, and contact. A link
 * straight to a section (e.g. /#contact) skips the intro.
 */
export default function HomePage({ active }: { active: boolean }) {
  // the section the visitor landed on (/#contact): "" while the page is rendered on the server and
  // during hydration, then the address's hash, read once
  const initialHash = useSyncExternalStore(noopSubscribe, readLandingHash, () => "");
  const [introEnded, setIntroDone] = useState(false);
  // the page starts its entrance as the black begins to sweep away, not after it has gone
  const [revealStarted, setRevealing] = useState(false);
  // landing straight on a section skips the intro
  const introDone = introEnded || Boolean(initialHash);
  const revealing = revealStarted || Boolean(initialHash);
  const startReveal = useCallback(() => setRevealing(true), []);
  const finishIntro = useCallback(() => setIntroDone(true), []);
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleMenu = useCallback(() => setMenuOpen((open) => !open), []);

  // the header draws in dark ink over light sections and in white over dark ones

  // a reload (even a hard one) opens at the top, at the intro and the hero, instead of the
  // browser putting the page back where it was scrolled before
  useEffect(() => {
    const { history } = window;
    const previous = history.scrollRestoration;
    history.scrollRestoration = "manual";
    if (!initialHash) window.scrollTo(0, 0);
    return () => {
      history.scrollRestoration = previous;
    };
  }, [initialHash]);

  // landing on /#section: jump there once the page has laid out
  useEffect(() => {
    if (!initialHash) return;
    const timers = [350, 1400].map((delay) =>
      window.setTimeout(() => document.getElementById(initialHash)?.scrollIntoView({ behavior: "auto" }), delay),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [initialHash]);

  // a menu link to a section on this page closes the menu and scrolls smoothly to the target
  useEffect(() => {
    const onHashChange = () => {
      setMenuOpen(false);
      const hash = window.location.hash.replace("#", "");
      if (hash) {
        window.setTimeout(() => {
          document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 60);
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return (
    <div className="relative min-h-screen bg-white">
      {!introDone && <HomeIntro onLeave={startReveal} onDone={finishIntro} start={active} />}
      <Header menuOpen={menuOpen} onToggleMenu={toggleMenu} hidden={!revealing} />
      <MenuFrame open={menuOpen} />
      {/* the page slides down under the open menu, as on the other pages */}
      <motion.main
        animate={{ y: menuOpen ? "6.25rem" : 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        onClick={() => menuOpen && setMenuOpen(false)}
        className={`relative z-30 origin-top overflow-x-clip bg-white ${menuOpen ? "cursor-pointer" : ""}`}
      >
        {/* as the black sweeps up, the hero rises gently into place beneath it */}
        <motion.div
          initial={initialHash ? false : { y: 90, scale: 0.97 }}
          animate={revealing ? { y: 0, scale: 1 } : undefined}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10"
        >
          <HomeHero play={revealing} />
        </motion.div>
        {/* the statement starts under the hero, so its curved bottom edge opens onto black */}
        <div className="-mt-[min(14dvh,16vw)]">
          <HomeStatement />
        </div>
        <HomeFutureNetwork />
        <HomeClients />
        <HomeServicePillars />
        <HomeTestimonials />
        <HomeGlobalPresence />
        <HomeContact />
      </motion.main>
    </div>
  );
}
