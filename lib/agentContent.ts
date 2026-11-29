import { readContent } from "./contentStore";
import { loadBlogsData, loadCaseStudiesData, type ProductsData, type SiteContent } from "./dataLoader";
import { SITE_URL, absoluteUrl } from "./seo";
import { mergeSite, phoneHref } from "./siteContent";
import { SERVICE_PILLARS } from "./servicePillars";

/**
 * What the site tells software agents about itself: the business details for the JSON-LD on every
 * page, and the plain-text summaries served at /llms.txt and as the home page's Markdown version.
 * Server only (reads the content store); everything comes from the admin-edited content, so it never
 * drifts from what the pages show.
 */

export const SITE_NAME = "Incial";
export const SITE_TAGLINE = "We build brand, business and beyond.";
export const SITE_DESCRIPTION =
  "Incial is a creative digital agency building brands, experiences, and products — branding, technology, and digital experience under one roof.";

/** The site's main pages, in the order agents should read them. */
export const KEY_PAGES: readonly { path: string; title: string; about: string }[] = [
  { path: "/", title: "Home", about: "Who Incial is, what we do, selected work and how to get in touch." },
  { path: "/about", title: "About", about: "The team, our story and how we work." },
  { path: "/products", title: "Products", about: "Software Incial designs, builds and runs: WorkHub and StockFlow." },
  { path: "/case-studies", title: "Case studies", about: "Client projects, from the brief to the result." },
  { path: "/blogs", title: "Blog", about: "Articles on branding, technology and marketing." },
  { path: "/learn-together", title: "Learn Together", about: "Free sessions and events Incial runs for the community." },
  { path: "/careers", title: "Careers", about: "Open roles and what it is like to work at Incial." },
  { path: "/contact", title: "Contact", about: "Email, phone, WhatsApp and the project enquiry form." },
  { path: "/terms", title: "Terms of Use", about: "The terms for using this website." },
  { path: "/privacy", title: "Privacy Policy", about: "What personal information the website collects and why." },
];

/** The logo for structured data: the white mark on black, as a PNG that search results can show. */
const SCHEMA_LOGO_PATH = "/logo/incial-logo-512.png";

/** Social profiles that identify the business (a chat link such as WhatsApp is not a profile). */
const NOT_A_PROFILE = new Set(["WhatsApp"]);

export async function loadSiteDetails(): Promise<SiteContent> {
  const record = await readContent<Partial<SiteContent>>("site");
  return mergeSite(record?.data);
}

/** The JSON-LD graph for every page: the business, its contact point and the website. */
export function siteJsonLd(site: SiteContent): string {
  const organizationId = `${SITE_URL}/#organization`;
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: SITE_NAME,
        url: SITE_URL,
        // Search results show the logo on white, so the white SVG mark would be invisible: use it on black.
        logo: absoluteUrl(SCHEMA_LOGO_PATH),
        image: absoluteUrl(SCHEMA_LOGO_PATH),
        description: SITE_DESCRIPTION,
        slogan: SITE_TAGLINE,
        email: site.contact.email,
        telephone: phoneHref(site.contact.phone).replace(/^tel:/, ""),
        address: { "@type": "PostalAddress", addressLocality: site.contact.location, addressCountry: "IN" },
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "sales",
            email: site.contact.email,
            telephone: phoneHref(site.contact.phone).replace(/^tel:/, ""),
            availableLanguage: ["English", "Malayalam"],
          },
          { "@type": "ContactPoint", contactType: "recruitment", email: site.careersEmail },
        ],
        sameAs: site.social.filter((link) => !NOT_A_PROFILE.has(link.platform) && link.url).map((link) => link.url),
        knowsAbout: SERVICE_PILLARS.map((pillar) => pillar.label),
        makesOffer: SERVICE_PILLARS.map((pillar) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: pillar.label, description: pillar.summary, url: absoluteUrl(`/services/${pillar.slug}`) },
        })),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        inLanguage: "en",
        publisher: { "@id": organizationId },
      },
    ],
  };
  // "<" escaped so content can never close the script tag it is written into
  return JSON.stringify(graph).replace(/</g, "\\u003c");
}

export interface AgentData {
  site: SiteContent;
  cases: { slug: string; title: string; category: string }[];
  products: { name: string; tagline: string; url: string; category?: string }[];
  posts: { slug: string; title: string }[];
}

/** How long the summaries' data is reused before it is read again (the MCP endpoint can be busy). */
const AGENT_DATA_TTL_MS = 5 * 60 * 1000;
let agentDataCache: { at: number; data: Promise<AgentData> } | null = null;

/** Everything the agent summaries describe, read from the content store (reused for a few minutes). */
export function loadAgentData(): Promise<AgentData> {
  const now = Date.now();
  if (agentDataCache && now - agentDataCache.at < AGENT_DATA_TTL_MS) return agentDataCache.data;
  const data = readAgentData();
  agentDataCache = { at: now, data };
  // a failed read is not kept: the next request tries again
  data.catch(() => {
    if (agentDataCache?.data === data) agentDataCache = null;
  });
  return data;
}

async function readAgentData(): Promise<AgentData> {
  const [site, caseStudies, productsRecord, blogs] = await Promise.all([
    loadSiteDetails(),
    loadCaseStudiesData(),
    readContent<ProductsData>("products"),
    loadBlogsData(),
  ]);
  const posts = new Map<string, string>();
  for (const post of [...blogs.popularPosts, ...blogs.newestPosts]) posts.set(post.slug, post.title);
  return {
    site,
    cases: caseStudies.cases.map(({ slug, title, category }) => ({ slug, title, category })),
    products: (productsRecord?.data.products ?? [])
      .filter((product) => product.available)
      .map((product) => ({
        name: product.name,
        // the product's own first paragraph (its tagline is often just "by Incial")
        tagline: firstParagraph(product.description) || product.tagline,
        url: product.tryUrl,
        category: product.category,
      })),
    posts: Array.from(posts, ([slug, title]) => ({ slug, title })),
  };
}

/**
 * The home page's own JSON-LD: the services Incial offers, its software products and its case
 * studies, each tied to the organisation described on every page.
 */
export async function homeJsonLd(): Promise<string> {
  const data = await loadAgentData();
  const provider = { "@id": `${SITE_URL}/#organization` };
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/#webpage`,
        url: SITE_URL,
        name: `${SITE_NAME}: ${SITE_TAGLINE}`,
        description: SITE_DESCRIPTION,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: provider,
      },
      ...SERVICE_PILLARS.map((pillar) => ({
        "@type": "Service",
        "@id": absoluteUrl(`/services/${pillar.slug}#service`),
        name: pillar.label,
        serviceType: pillar.label,
        description: pillar.summary,
        url: absoluteUrl(`/services/${pillar.slug}`),
        provider,
        areaServed: "Worldwide",
      })),
      ...data.products.map((product) => ({
        "@type": "SoftwareApplication",
        name: product.name,
        description: product.tagline,
        applicationCategory: "BusinessApplication",
        ...(product.category ? { applicationSubCategory: product.category } : {}),
        operatingSystem: "Web",
        ...(product.url ? { url: product.url } : {}),
        publisher: provider,
      })),
      {
        "@type": "ItemList",
        name: "Case studies",
        itemListElement: data.cases.map((study, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: study.title,
          url: absoluteUrl(`/case-studies/${study.slug}`),
        })),
      },
    ],
  };
  // "<" escaped so content can never close the script tag it is written into
  return JSON.stringify(graph).replace(/</g, "\\u003c");
}

/** A product description's opening paragraph, at most one sentence-sized line for summaries. */
function firstParagraph(description: string | string[]): string {
  const first = (Array.isArray(description) ? description[0] : description) ?? "";
  const line = first.replace(/\s+/g, " ").trim();
  return line.length > 220 ? `${line.slice(0, 217).trimEnd()}...` : line;
}

/** Text from the content store on one line, so it cannot break the Markdown around it. */
function inline(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function contactLines(site: SiteContent): string[] {
  return [
    `- Email: [${site.contact.email}](mailto:${site.contact.email})`,
    `- Phone: [${site.contact.phone}](${phoneHref(site.contact.phone)})`,
    `- WhatsApp: ${site.contact.whatsapp}`,
    `- Location: ${inline(site.contact.location)}`,
    `- Careers: [${site.careersEmail}](mailto:${site.careersEmail})`,
  ];
}

/** /llms.txt: what the site is, and links to the pages worth reading (llmstxt.org format). */
export async function buildLlmsTxt(): Promise<string> {
  const data = await loadAgentData();
  return [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `${SITE_TAGLINE} Incial works with businesses on branding, technology (websites, apps and software), marketing and media, and builds its own software products. Based in ${inline(data.site.contact.location)}.`,
    "",
    "## Pages",
    "",
    ...KEY_PAGES.map((page) => `- [${page.title}](${absoluteUrl(page.path)}): ${page.about}`),
    "",
    "## Services",
    "",
    ...SERVICE_PILLARS.map((pillar) => `- [${pillar.label}](${absoluteUrl(`/services/${pillar.slug}`)}): ${pillar.summary}`),
    "",
    "## Case studies",
    "",
    ...data.cases.map((study) => `- [${inline(study.title)}](${absoluteUrl(`/case-studies/${study.slug}`)}): ${inline(study.category)}`),
    "",
    "## Contact",
    "",
    ...contactLines(data.site),
    "",
    "## Optional",
    "",
    `- [Home page in Markdown](${absoluteUrl("/index.md")})`,
    `- [Sitemap](${absoluteUrl("/sitemap.xml")})`,
    `- [MCP server card](${absoluteUrl("/mcp/server-card")}): read-only MCP tools at ${absoluteUrl("/mcp")}`,
    ...data.posts.map((post) => `- [${inline(post.title)}](${absoluteUrl(`/blogs/${post.slug}`)})`),
    "",
  ].join("\n");
}

/** The home page as Markdown, for agents that ask for it (Accept: text/markdown) or open /index.md. */
export async function buildHomeMarkdown(): Promise<string> {
  const data = await loadAgentData();
  return [
    `# ${SITE_NAME}: ${SITE_TAGLINE}`,
    "",
    SITE_DESCRIPTION,
    "",
    "## What we do",
    "",
    ...SERVICE_PILLARS.flatMap((pillar) => [
      `### [${pillar.label}](${absoluteUrl(`/services/${pillar.slug}`)})`,
      "",
      `${pillar.summary} ${pillar.lead.strong} ${pillar.lead.rest}`,
      "",
    ]),
    "## Our products",
    "",
    ...(data.products.length > 0
      ? data.products.map((product) => `- **${inline(product.name)}**: ${inline(product.tagline)}${product.url ? ` (${product.url})` : ""}`)
      : [`- See [Products](${absoluteUrl("/products")}).`]),
    "",
    "## Selected work",
    "",
    ...data.cases.map((study) => `- [${inline(study.title)}](${absoluteUrl(`/case-studies/${study.slug}`)}): ${inline(study.category)}`),
    "",
    "## Get in touch",
    "",
    "We reply within 24 hours.",
    "",
    ...contactLines(data.site),
    "",
    "## More",
    "",
    ...KEY_PAGES.filter((page) => page.path !== "/").map((page) => `- [${page.title}](${absoluteUrl(page.path)}): ${page.about}`),
    "",
  ].join("\n");
}
