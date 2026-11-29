"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { HiMenuAlt3 } from "react-icons/hi";
import { IoCloseOutline } from "react-icons/io5";
import SocialLinks from "@/components/ui/SocialLinks";
import NavMenu from "@/components/layout/NavMenu";
import { MobileMenu } from "@/components/mobile/MobileMenu";
import { useHeaderOnDark } from "@/hooks/useHeaderOnDark";

interface HeaderProps {
  menuOpen: boolean;
  onToggleMenu: () => void;
  variant?: "default" | "pill";
  hidden?: boolean;
  hideMobile?: boolean;
}

/** How far the page must scroll before the phone header gets its backdrop. */
const SCROLLED_PX = 24;

/** True once the page has scrolled further than `px` from the top. */
function useScrolledPast(px: number): boolean {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const check = () => setPast(window.scrollY > px);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [px]);
  return past;
}

/**
 * The site header. Its ink follows the section under it: white over dark sections, dark over light
 * ones (the `.stage-light` colours), on every page; over a dark section the open menu bar turns
 * white too (`.menu-on-dark`).
 */
export default function Header(props: HeaderProps) {
  const onDark = useHeaderOnDark();
  return (
    <div className={onDark ? "contents menu-on-dark" : "contents stage-light"}>
      <HeaderBar {...props} />
    </div>
  );
}

function HeaderBar({
  menuOpen,
  onToggleMenu,
  variant = "default",
  hidden,
  hideMobile = false,
}: HeaderProps) {
  const pathname = usePathname();
  const shouldHideMobile = hideMobile;
  const [scrollHidden, setScrollHidden] = useState(false);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    setScrollHidden(false);
    lastScrollYRef.current = 0;
  }, [pathname]);

  useEffect(() => {
    if (menuOpen || pathname === "/") {
      setScrollHidden(false);
      return;
    }

    const threshold = 6;
    const topThreshold = 24;

    lastScrollYRef.current =
      window.scrollY || document.documentElement.scrollTop || 0;

    const handleScroll = (event: Event) => {
      const target = event.target;
      const currentScrollY =
        target instanceof Element &&
        target !== document.documentElement &&
        target !== document.body
          ? target.scrollTop
          : window.scrollY || document.documentElement.scrollTop || 0;

      const delta = currentScrollY - lastScrollYRef.current;
      if (Math.abs(delta) < threshold) return;

      if (currentScrollY <= topThreshold) {
        setScrollHidden(false);
      } else {
        setScrollHidden(delta > 0);
      }

      lastScrollYRef.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("scroll", handleScroll, {
      passive: true,
      capture: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("scroll", handleScroll, true);
    };
  }, [menuOpen, pathname]);

  const shouldHide = !menuOpen && (hidden ?? scrollHidden);
  const scrolled = useScrolledPast(SCROLLED_PX);

  if (variant === "pill") {
    return (
      <>
        {/* ── MOBILE header bar (pill variant) ── */}
        {!shouldHideMobile && (
          <motion.div
            initial={false}
            animate={{ y: shouldHide ? -96 : 0, opacity: shouldHide ? 0 : 1 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            style={{ pointerEvents: menuOpen || shouldHide ? "none" : "auto" }}
            className="fixed left-0 right-0 top-0 z-40 flex items-center justify-between bg-transparent px-6 py-5 md:hidden"
          >
            <div className="text-sm font-light tracking-wide text-stage-ink">
              We Are <span className="font-bold">incial.</span>
            </div>
            <button
              onClick={onToggleMenu}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-stage-ink/60 text-stage-ink transition-colors hover:bg-stage-ink/10"
            >
              <HiMenuAlt3 className="text-2xl" />
            </button>
          </motion.div>
        )}

        {/* always mounted: the menu animates itself in and out */}
        {!shouldHideMobile && (
          <div className="md:hidden">
            <MobileMenu isOpen={menuOpen} onClose={onToggleMenu} />
          </div>
        )}

        {/* ── DESKTOP pill header (unchanged) ── */}
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{
            y: shouldHide ? -110 : menuOpen ? 100 : 0,
            opacity: shouldHide ? 0 : 1,
            scale: menuOpen ? 0.95 : 1,
          }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="fixed left-1/2 top-6 z-50 -translate-x-1/2 origin-top hidden md:block"
        >
          <div className="flex items-center gap-4 rounded-full border border-white/20 bg-black/60 px-5 py-3 backdrop-blur-md shadow-lg shadow-black/30">
            <div className="text-sm font-light tracking-wide text-white whitespace-nowrap">
              We Are <span className="font-bold">incial.</span>
            </div>
            <div className="h-4 w-px bg-white/20" />
            <SocialLinks />
            <div className="h-4 w-px bg-white/20" />
            <button
              onClick={onToggleMenu}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="flex cursor-pointer items-center gap-2 rounded-full border border-white/30 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              {menuOpen ? "Close" : "Menu"}
              {menuOpen ? (
                <IoCloseOutline className="text-lg" />
              ) : (
                <HiMenuAlt3 className="text-lg" />
              )}
            </button>
          </div>
        </motion.header>
      </>
    );
  }

  // ── DEFAULT VARIANT ──
  return (
    <>
      {/* ── MOBILE header bar ── */}
      {!shouldHideMobile && (
        <motion.div
          initial={false}
          animate={{ y: shouldHide ? -96 : 0, opacity: shouldHide ? 0 : 1 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          style={{ pointerEvents: menuOpen || shouldHide ? "none" : "auto" }}
          data-site-header
          // once the page scrolls, a frosted band in the page's tone keeps the logo and button
          // readable over whatever passes underneath (phones have no room to keep it clear)
          className={`fixed left-0 right-0 top-0 z-40 flex items-center justify-between px-6 py-4 transition-[background-color,backdrop-filter,box-shadow] duration-300 md:hidden ${
            scrolled && !menuOpen ? "bg-stage/75 shadow-[0_1px_0_rgba(127,127,127,0.18)] backdrop-blur-md" : "bg-transparent"
          }`}
        >
          <div className="text-sm font-light tracking-wide text-stage-ink">
            We Are <span className="font-bold">incial.</span>
          </div>
          <button
            onClick={onToggleMenu}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-stage-ink/60 text-stage-ink transition-colors hover:bg-stage-ink/10"
          >
            <HiMenuAlt3 className="text-2xl" />
          </button>
        </motion.div>
      )}

      {/* always mounted: the phone menu animates itself in and out */}
      {!shouldHideMobile && (
        <div className="md:hidden" data-site-header>
          <MobileMenu isOpen={menuOpen} onClose={onToggleMenu} />
        </div>
      )}

      <AnimatePresence>
        {menuOpen && (
          <>
            <div className="hidden md:block">
              <NavMenu onClose={onToggleMenu} />
            </div>
          </>
        )}
      </AnimatePresence>

      {/* ── DESKTOP header (unchanged, push-down animation only here) ── */}
      <motion.header
        initial={{ y: 0 }}
        animate={{
          y: shouldHide ? -100 : menuOpen ? 100 : 0,
          scale: menuOpen ? 0.95 : 1,
          opacity: shouldHide ? 0 : 1,
        }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none [&>*]:pointer-events-auto fixed left-0 right-0 top-0 z-50 origin-top items-center justify-between px-10 pb-4 pt-8 md:px-14 hidden md:flex"
      >
        <div className="text-lg font-light tracking-wide text-stage-ink">
          We Are <span className="font-bold">incial.</span>
        </div>
        <button
          onClick={onToggleMenu}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="flex cursor-pointer items-center gap-2 rounded-full border border-stage-ink/30 px-4 py-2 text-[13px] font-medium text-stage-ink transition-colors hover:bg-stage-ink/10"
        >
          {menuOpen ? "Close" : "Menu"}
          {menuOpen ? (
            <IoCloseOutline className="text-lg" />
          ) : (
            <HiMenuAlt3 className="text-lg" />
          )}
        </button>
        <SocialLinks />
      </motion.header>
    </>
  );
}