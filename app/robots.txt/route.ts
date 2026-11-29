import { SITE_URL } from "@/lib/seo";

/**
 * /robots.txt, written by hand (Next's robots metadata has no field for Content-Signal): the crawl
 * policy, how the content may be used (contentsignals.org: search and answering questions yes,
 * training AI models no), and where the sitemap and the llms.txt summary are.
 */
export const dynamic = "force-static";

const ROBOTS_TXT = [
  "User-Agent: *",
  "Content-Signal: search=yes, ai-input=yes, ai-train=no",
  "Allow: /",
  "Disallow: /admin",
  "Disallow: /api/",
  "",
  `Host: ${SITE_URL}`,
  `Sitemap: ${SITE_URL}/sitemap.xml`,
  `# A plain-text summary of the site for AI agents: ${SITE_URL}/llms.txt`,
  "",
].join("\n");

export function GET(): Response {
  return new Response(ROBOTS_TXT, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
