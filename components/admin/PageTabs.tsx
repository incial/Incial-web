"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** The admin screens that together edit the website's home page, in the order its sections appear. */
export const HOME_PAGE_TABS = [
  { href: "/admin/home", label: "Pictures & services" },
  { href: "/admin/clients", label: "Clients & testimonials" },
  { href: "/admin/trust", label: "Global presence" },
] as const;

/**
 * The tab bar between the home page screens (shown in their sticky header), so the home page reads
 * as one page in the admin even though its sections are saved separately.
 */
export function HomePageTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Home page sections">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-muted">Home page</p>
      <div className="flex flex-wrap gap-2">
        {HOME_PAGE_TABS.map(({ href, label }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`rounded-full border px-4 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                active ? "border-accent bg-accent/10 font-medium text-accent" : "border-separator text-muted hover:bg-default hover:text-foreground"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
