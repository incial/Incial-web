/**
 * Remote image hosts the Next.js image optimizer may fetch from (resized and served as WebP).
 * Shared by `next.config.ts` (its `images.remotePatterns`) and `components/ui/SiteImage.tsx`, which
 * serves pictures from any other host as they are instead of letting the optimizer refuse them.
 * A leading "**." matches the domain and any of its subdomains.
 */
export const OPTIMIZED_IMAGE_HOSTS = [
  "ik.imagekit.io",
  "**.amazonaws.com",
  "**.cloudfront.net",
  "media.licdn.com",
  "lh3.googleusercontent.com",
] as const;

function matchesHost(hostname: string, pattern: string): boolean {
  if (!pattern.startsWith("**.")) return hostname === pattern;
  const domain = pattern.slice(3);
  return hostname === domain || hostname.endsWith(`.${domain}`);
}

/**
 * Whether the image optimizer can handle this source: a file on this site ("/...", not "//"), or
 * an https:// address on one of OPTIMIZED_IMAGE_HOSTS. Anything else is served as it is.
 */
export function isOptimizableImage(src: string): boolean {
  if (src.startsWith("/")) return !src.startsWith("//");
  try {
    const url = new URL(src);
    return url.protocol === "https:" && OPTIMIZED_IMAGE_HOSTS.some((pattern) => matchesHost(url.hostname, pattern));
  } catch {
    return false;
  }
}
