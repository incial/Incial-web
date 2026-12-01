"use client";

import MenuFrame from "@/components/layout/MenuFrame";
import { useState } from "react";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ShaderHero from "@/components/ui/ShaderHero";
import StretchHeading from "@/components/features/products/StretchHeading";
import BlogRow, { MobilePost } from "@/components/features/blogs/BlogRow";
import type { BlogPost } from "@/lib/dataLoader";
import { useSectionsConfig } from "@/lib/useSectionsConfig";
import { menuShift } from "@/lib/menuShift";

interface BlogsClientProps {
  popularPosts: BlogPost[];
  newestPosts: BlogPost[];
}

export default function BlogsClient({
  popularPosts,
  newestPosts,
}: BlogsClientProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const sectionsConfig = useSectionsConfig();
  const isDisabled = sectionsConfig["blogs"] === false;

  // ── Disabled state ────────────────────────────────────────────────────────
  const disabledContent = (
    <div className="flex min-h-[70vh] items-center justify-center bg-black text-white px-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-4">Section Disabled</h1>
        <p className="text-gray-400">This page is currently unavailable.</p>
      </div>
    </div>
  );

  // ── Desktop page body ─────────────────────────────────────────
  // a post shows once: if the same one is in both lists, it stays in Popular only
  const popularKeys = new Set(popularPosts.flatMap((post) => [`id:${post.id}`, `slug:${post.slug}`, `title:${post.title.trim().toLowerCase()}`]));
  const newestOnly = newestPosts.filter(
    (post) => !popularKeys.has(`id:${post.id}`) && !popularKeys.has(`slug:${post.slug}`) && !popularKeys.has(`title:${post.title.trim().toLowerCase()}`),
  );
  const groups = [
    { id: "blog-popular", label: "Popular", posts: popularPosts },
    { id: "blog-newest", label: "Newest", posts: newestOnly },
  ].filter((group) => sectionsConfig[group.id] !== false && group.posts.length > 0);

  // One page for every screen size, rendered on the server so search engines read the posts: a
  // single hero (one H1), then the full rows on wider screens and the simpler phone list on phones,
  // chosen by CSS so nothing swaps or jumps after the page loads.
  const pageBody = (
    <>
      <ShaderHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Blogs" }]}
        title={<StretchHeading emphasis="Blogs" baseWeight={700} stretch={false} />}
        titleClassName="text-5xl italic md:text-8xl"
        tagline="Sharp ideas, practical playbooks, and stories from the teams building standout digital experiences."
        scrollTargetId="blog-list"
        compact
      />

      <main id="blog-list" className="mx-auto max-w-[1431px] scroll-mt-4 px-5 pb-16 pt-14 sm:px-8 md:pb-28 md:pt-24 lg:px-12">
        {/* wider screens: full-width rows */}
        <div className="hidden md:block">
          {groups.map((group, groupIndex) => (
            <section key={group.id} aria-label={group.label} className={groupIndex > 0 ? "mt-28" : ""}>
              <motion.h2
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="mb-12 inline-flex items-center gap-4 text-2xl font-normal tracking-[-0.02em] text-[#151716] md:text-3xl"
              >
                <span className="h-px w-10 bg-black/30" />
                {group.label}
              </motion.h2>
              {/* the lines run the full width of the page, like the grid on the case studies */}
              <div className="-mx-5 sm:-mx-8 lg:-mx-12">
                {group.posts.map((post, i) => (
                  <BlogRow key={post.id} post={post} priority={groupIndex === 0 && i === 0} last={i === group.posts.length - 1} />
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* phones: a simpler stacked list */}
        <div className="md:hidden">
          {groups.map((group, groupIndex) => (
            <section key={group.id} aria-label={group.label} className={groupIndex > 0 ? "mt-16" : ""}>
              <h2 className="mb-8 inline-flex items-center gap-3 text-2xl font-normal tracking-[-0.02em]">
                <span className="h-px w-8 bg-black/30" />
                {group.label}
              </h2>
              <div className="flex flex-col gap-12">
                {group.posts.map((post, i) => (
                  <MobilePost key={post.id} post={post} priority={false} last={i === group.posts.length - 1} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>

      <div className="rounded-t-[2rem] bg-black pb-4 pt-8 text-white">
        <div className="mx-auto max-w-[1431px] px-5 sm:px-8 lg:px-12">
          <Footer />
        </div>
      </div>
    </>
  );

  // ── Disabled routing ──────────────────────────────────────────────────────
  if (isDisabled) {
    return (
      <div className="relative min-h-screen bg-white">
        <Header menuOpen={menuOpen} onToggleMenu={() => setMenuOpen(!menuOpen)} />
        {disabledContent}
      </div>
    );
  }

  // ── Page render: one shell for every screen size (the shared header, the page scrolling as a
  // whole); phones get their own simpler list inside it ─────────────────────────────────────────
  return (
    <div className="relative min-h-screen bg-white">
      <Header menuOpen={menuOpen} onToggleMenu={() => setMenuOpen(!menuOpen)} />

      <MenuFrame open={menuOpen} />

      <motion.div
        animate={{
          y: menuShift(menuOpen, 100),
        }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative origin-top overflow-x-clip bg-[#f7f9f8] text-[#151716] min-h-screen"
        style={{ zIndex: 30 }}
      >
        {pageBody}
      </motion.div>
    </div>
  );
}
