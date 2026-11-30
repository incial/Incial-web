/**
 * Shared search-engine helpers: the site's public address (the same one the root layout uses for
 * canonical links) and the BreadcrumbList structured data that mirrors a page's visible breadcrumbs.
 * Client-safe (it only reads the public NEXT_PUBLIC_SITE_URL).
 */

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://incial.in").replace(/\/+$/, "");

/** An absolute address on this site for a path ("/about" → "https://incial.in/about"). */
export function absoluteUrl(path: string): string {
  return path.startsWith("http") ? path : `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** The share picture for pages without one of their own (1200×630, the brand mark and tagline on black). */
export const DEFAULT_SHARE_IMAGE = {
  url: "/og/incial-share.png",
  width: 1200,
  height: 630,
  alt: "Incial: we build brand, business and beyond.",
} as const;

/** Search results cut descriptions at about this many characters. */
const MAX_DESCRIPTION_LENGTH = 155;

/**
 * A meta description from any text: Markdown emphasis and extra whitespace removed, and cut at a word
 * boundary with an ellipsis when it runs past what search results show.
 */
export function metaDescription(text: string, max: number = MAX_DESCRIPTION_LENGTH): string {
  const plain = text.replace(/[*_#>`]+/g, "").replace(/\s+/g, " ").trim();
  if (plain.length <= max) return plain;
  const cut = plain.slice(0, max - 1);
  const atWord = cut.slice(0, Math.max(cut.lastIndexOf(" "), Math.floor(max * 0.6)));
  return `${atWord.replace(/[\s,;:.–—-]+$/, "")}…`;
}

export interface SocialCard {
  title: string;
  url: string;
  description?: string;
  type?: "website" | "article";
  /** The page's own picture; the default share image when left out. */
  image?: { url: string; alt: string };
}

/**
 * The Open Graph and Twitter fields for a page. A page's `openGraph` replaces the root layout's whole
 * block, so every page sets the site name, locale and a picture here instead of relying on the layout.
 */
export function socialMetadata({ title, url, description, type = "website", image }: SocialCard) {
  const picture = image ?? DEFAULT_SHARE_IMAGE;
  return {
    openGraph: {
      type,
      siteName: "Incial",
      locale: "en_US",
      url,
      title,
      ...(description ? { description } : {}),
      images: [picture],
    },
    twitter: {
      card: "summary_large_image" as const,
      title,
      ...(description ? { description } : {}),
      images: [picture.url],
    },
  };
}

/** A JSON-LD object as a string for a <script type="application/ld+json">, with "<" escaped. */
export function jsonLdString(data: Record<string, unknown>): string {
  return JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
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
  return jsonLdString({ "@type": "BreadcrumbList", itemListElement: items });
}
