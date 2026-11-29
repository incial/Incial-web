"use client";

import Link from "next/link";
import { useSiteContent } from "@/lib/useSiteContent";

/** The company and legal pages every footer links to (also how agents find them). */
const FOOTER_LINKS = [
  { href: "/about", label: "About" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
] as const;

function FooterLinks({ className }: { className: string }) {
  return (
    <nav aria-label="Company" className={className}>
      {FOOTER_LINKS.map((link) => (
        <Link key={link.href} href={link.href} className="underline-offset-4 transition-opacity hover:underline hover:opacity-100 focus-visible:underline">
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

interface FooterProps {
  noPadding?: boolean;
}

export default function Footer({ noPadding = false }: FooterProps) {
  // the location edited at /admin/site (the built-in one until it loads)
  const { contact } = useSiteContent();
  return (
    <footer className="w-full py-4 text-stage-ink opacity-70">
      <div className={noPadding ? "w-full" : "container mx-auto px-6 md:px-12 w-full"}>
        {/* Mobile layout */}
        <div className="flex flex-col items-center justify-center gap-2 md:hidden">
          <div className="text-base font-bold tracking-tight text-center">incial</div>
          <div className="flex flex-col items-center text-center">
            <span className="text-xs font-light italic leading-tight text-gray-400">Location:</span>
            <span className="text-[13px] leading-snug">{contact.location}</span>
          </div>
          <FooterLinks className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-[13px]" />
        </div>

        {/* Desktop layout */}
        <div className="hidden md:grid grid-cols-3 items-center text-base w-full">
          <div className="flex flex-col text-left">
            <span className="font-light italic text-gray-400">Location:</span>
            <span>{contact.location}</span>
          </div>
          <div className="text-2xl font-bold tracking-tight text-center">incial</div>
          <FooterLinks className="flex flex-wrap justify-end gap-x-5 gap-y-1 text-sm" />
        </div>
      </div>
    </footer>
  );
}