"use client";

import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import MenuFrame from "@/components/layout/MenuFrame";
import Footer from "@/components/layout/Footer";
import ShaderHero from "@/components/ui/ShaderHero";
import { menuShift } from "@/lib/menuShift";

interface InfoPageProps {
  /** The page name, used for the heading and the last breadcrumb. */
  title: string;
  tagline?: ReactNode;
  /** The page body. */
  children: ReactNode;
  /** Draws the site footer under the body (off when the body brings its own, like the contact section). */
  footer?: boolean;
}

/** The shell of the plain information pages (contact, terms, privacy): menu, compact banner, body. */
export default function InfoPage({ title, tagline, children, footer = true }: InfoPageProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="relative min-h-screen bg-white">
      <Header menuOpen={menuOpen} onToggleMenu={() => setMenuOpen((open) => !open)} />
      <MenuFrame open={menuOpen} />
      <motion.div
        animate={{ y: menuShift(menuOpen, 100) }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative min-h-screen origin-top overflow-x-clip bg-[#f7f9f8] text-[#151716]"
        style={{ zIndex: 30 }}
      >
        <ShaderHero
          breadcrumbs={[{ label: "Home", href: "/" }, { label: title }]}
          title={title}
          tagline={tagline}
          scrollTargetId="page-content"
          compact
        />
        <div id="page-content">{children}</div>
        {footer && (
          <div className="mt-16">
            <Footer />
          </div>
        )}
      </motion.div>
    </div>
  );
}

interface LegalSection {
  heading: string;
  body: ReactNode;
}

/** A legal document's body: when it was last changed, then numbered sections in a readable column. */
export function LegalDocument({ updated, intro, sections }: { updated: string; intro: ReactNode; sections: readonly LegalSection[] }) {
  return (
    <article className="mx-auto max-w-[46rem] px-6 pt-16 text-[1.02rem] leading-relaxed text-black/75 md:pt-24">
      <p className="text-sm text-black/45">Last updated {updated}</p>
      <div className="mt-6 space-y-4">{intro}</div>
      {sections.map((section, index) => (
        <section key={section.heading} className="mt-12">
          <h2 className="mb-4 text-xl font-medium tracking-[-0.02em] text-[#151716] md:text-2xl">
            {index + 1}. {section.heading}
          </h2>
          <div className="space-y-4 [&_a]:underline [&_a]:underline-offset-4 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">{section.body}</div>
        </section>
      ))}
    </article>
  );
}
