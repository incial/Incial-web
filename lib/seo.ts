/**
 * Shared search-engine helpers: the site's public address (the same one the root layout uses for
 * canonical links) and the BreadcrumbList structured data that mirrors a page's visible breadcrumbs.
 * Client-safe (it only reads the public NEXT_PUBLIC_SITE_URL).
 */

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://incial.com").replace(/\/+$/, "");

/** An absolute address on this site for a path ("/about" → "https://incial.com/about"). */
export function absoluteUrl(path: string): string {
  return path.startsWith("http") ? path : `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export interface BreadcrumbStep {
  label: string;
  /** The step's page; the last step (the current page) may leave it out. */
  href?: string;
}

/**
 * schema.org BreadcrumbList for the given trail, as a JSON string ready for a
 * <script type="application/ld+json">. The current page (`currentPath`) fills in a last step with no
 * link of its own. Only steps that resolve to an address are listed, as Google requires.
 */
export function breadcrumbJsonLd(steps: readonly BreadcrumbStep[], currentPath: string): string {
  const items = steps
    .map((step, index) => ({ name: step.label, href: step.href ?? (index === steps.length - 1 ? currentPath : undefined) }))
    .filter((step): step is { name: string; href: string } => Boolean(step.href) && !step.href!.includes("#"))
    .map((step, index) => ({ "@type": "ListItem", position: index + 1, name: step.name, item: absoluteUrl(step.href) }));
  // "<" escaped so a label can never close the script tag
  return JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items }).replace(/</g, "\\u003c");
}
