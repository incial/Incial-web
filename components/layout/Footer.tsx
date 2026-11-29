"use client";

import { useSiteContent } from "@/lib/useSiteContent";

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
        </div>

        {/* Desktop layout */}
        <div className="hidden md:grid grid-cols-3 items-center text-base w-full">
          <div className="flex flex-col text-left">
            <span className="font-light italic text-gray-400">Location:</span>
            <span>{contact.location}</span>
          </div>
          <div className="text-2xl font-bold tracking-tight text-center">incial</div>
          <div className="w-full"></div>
        </div>
      </div>
    </footer>
  );
}