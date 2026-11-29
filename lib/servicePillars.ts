/**
 * The four service pillars: the home page's pillar cards and the /services/[pillar] pages both
 * read from here. Plain data (no server-only imports), so client and server components can share it.
 */

export type PillarSlug = "technology" | "branding" | "marketing" | "media";

export interface PillarOffering {
  name: string;
  description: string;
}

export interface PillarStep {
  title: string;
  description: string;
}

export interface PillarCaseLink {
  slug: string;
  client: string;
  scope: string;
}

export interface ServicePillar {
  slug: PillarSlug;
  /** The pillar's name, e.g. "Branding & Design". */
  label: string;
  /** The short verb title on the home card, e.g. "We brand.". */
  title: string;
  /** One sentence for the home card and the page's meta description. */
  summary: string;
  /** The home section's lead line while this pillar's card is open: its opening phrase is emphasised. */
  lead: { strong: string; rest: string };
  /** The detail page's headline. */
  headline: string;
  /** The detail page's opening paragraph. */
  intro: string;
  offerings: readonly PillarOffering[];
  /** The tools, platforms and formats this pillar works with. */
  stack: readonly string[];
  process: readonly PillarStep[];
  /** Case studies on the site that show this pillar's work. */
  work: readonly PillarCaseLink[];
  /** An extra line on the card (Technology's own products). */
  note?: { label: string; value: string };
  /** Looping clip for the open home card (muted, ≤ 500 KB); `imageSrc` is its still. */
  videoSrc: string;
  imageSrc: string;
  imageAlt: string;
  /** CSS object-position for the picture and video crop, for example "center" or "50% 42%". */
  objectPosition: string;
}

export const SERVICE_PILLARS: readonly ServicePillar[] = [
  {
    slug: "technology",
    label: "Technology",
    title: "We build.",
    summary: "Websites, apps and software that load fast, scale with you and are easy for your team to run.",
    lead: { strong: "We design and engineer websites, apps and software,", rest: "from the first wireframe to launch and the support after it." },
    headline: "Technology that works as hard as you do.",
    intro:
      "We design and engineer websites, mobile apps and custom software, from the first wireframe to launch and the support after it. Everything we ship is built to be fast, secure and simple for your team to update, so your product keeps up as your business grows.",
    offerings: [
      { name: "Websites", description: "Marketing sites and content-managed websites built for speed, search and easy editing." },
      { name: "E-commerce", description: "Online stores, from Shopify set-ups to custom storefronts, with payments, catalogues and fulfilment wired in." },
      { name: "Mobile apps", description: "iOS and Android apps with one shared codebase, from prototype to store release." },
      { name: "Custom software", description: "Dashboards, portals and internal tools shaped around the way your team actually works." },
      { name: "AI tools & automation", description: "Assistants, document workflows and automations that take repetitive work off your team." },
    ],
    stack: ["Next.js", "React", "React Native", "Node.js", "TypeScript", "PostgreSQL", "Shopify", "AWS", "OpenAI & Claude APIs"],
    process: [
      { title: "Discover", description: "We map your goals, users and existing systems, and agree on what success looks like." },
      { title: "Design", description: "Wireframes, then high-fidelity screens you can click through before any code is written." },
      { title: "Build", description: "Short, demo-able sprints, so you see real progress every week." },
      { title: "Launch & support", description: "We release, monitor and keep improving, with a team that already knows your product." },
    ],
    work: [
      { slug: "homescapes", client: "Homescapes", scope: "Shopify D2C store" },
      { slug: "blaupunkt", client: "Blaupunkt EV", scope: "Web design & development" },
      { slug: "internhub", client: "InternHub", scope: "Product build" },
    ],
    note: { label: "Our products", value: "WorkHub · SoftWork" },
    videoSrc: "/videos/services/technology-laptop.mp4",
    imageSrc: "/images/services/service-monitor.jpg",
    imageAlt: "Software engineering workstation",
    objectPosition: "50% 42%",
  },
  {
    slug: "branding",
    label: "Branding & Design",
    title: "We brand.",
    summary: "Identities, logos and interfaces that make people notice you, remember you and trust you.",
    lead: { strong: "We build brands from the strategy up:", rest: "what you stand for, how you sound and how you look everywhere a customer meets you." },
    headline: "A brand people notice, remember and trust.",
    intro:
      "We build brands from the strategy up: what you stand for, how you sound and how you look everywhere a customer meets you. The result is a complete identity system your team can use with confidence, on screen, on shelves and in print.",
    offerings: [
      { name: "Brand strategy", description: "Positioning, audience and messaging that give every design decision a reason." },
      { name: "Brand identity", description: "Logo, colour, typography and imagery brought together into one recognisable system." },
      { name: "UI / UX design", description: "Websites and apps that are clear to use and unmistakably yours." },
      { name: "Packaging & print", description: "Packaging, labels and printed collateral that stand out on the shelf and in the hand." },
      { name: "Brand guidelines", description: "A practical guide so your team and partners keep the brand consistent." },
    ],
    stack: ["Figma", "Adobe Illustrator", "Adobe Photoshop", "Adobe InDesign", "After Effects", "Blender"],
    process: [
      { title: "Listen", description: "Workshops and research to understand your business, audience and competitors." },
      { title: "Define", description: "A clear position and voice, agreed before we draw a single line." },
      { title: "Design", description: "Identity routes, refined with you into one confident direction." },
      { title: "Roll out", description: "Guidelines, templates and files ready for every place the brand appears." },
    ],
    work: [
      { slug: "datalabs", client: "DataLabs", scope: "AI brand identity" },
      { slug: "homescapes", client: "Homescapes", scope: "Visual identity" },
    ],
    videoSrc: "/videos/services/branding.mp4",
    imageSrc: "/images/services/service-ux.jpg",
    imageAlt: "Brand and UI/UX wireframing workspace",
    objectPosition: "center",
  },
  {
    slug: "marketing",
    label: "Marketing",
    title: "We market.",
    summary: "Social, search and paid campaigns that bring the right people to you, again and again.",
    lead: { strong: "We run marketing measured by results, not reach:", rest: "social, search and paid campaigns working together, guided by data." },
    headline: "The right people, finding you, again and again.",
    intro:
      "We plan and run marketing that is measured by results, not just reach. Organic social, search and paid campaigns work together, guided by data, so every rupee you spend has a job to do and you can see what it brought back.",
    offerings: [
      { name: "Social media management", description: "Content calendars, posting and community management across the platforms that matter to you." },
      { name: "Performance ads", description: "Meta and Google campaigns built, tested and optimised for leads and sales." },
      { name: "SEO", description: "Technical, on-page and content work that earns you steady traffic from search." },
      { name: "Digital marketing strategy", description: "A clear plan of channels, budget and goals, reviewed against real numbers." },
      { name: "Personal branding", description: "Positioning and content that build founders and leaders into trusted voices." },
    ],
    stack: ["Meta Ads", "Google Ads", "Google Analytics 4", "Search Console", "LinkedIn", "Instagram", "YouTube"],
    process: [
      { title: "Audit", description: "Where you are today: channels, content, competitors and what the numbers say." },
      { title: "Plan", description: "Goals, audiences, channels and budget set out in one clear strategy." },
      { title: "Run", description: "Content and campaigns launched, managed and tested week by week." },
      { title: "Report & refine", description: "Plain-language reports on what worked, and what we will change next." },
    ],
    work: [
      { slug: "funfee", client: "Funfee", scope: "Social media & launch" },
      { slug: "livelong-wealth", client: "Livelong Wealth", scope: "Financial services marketing" },
    ],
    videoSrc: "/videos/services/marketing.mp4",
    imageSrc: "/images/services/service-analytics.jpg",
    imageAlt: "Digital marketing and performance analytics",
    objectPosition: "center",
  },
  {
    slug: "media",
    label: "Media Production",
    title: "We create.",
    summary: "Ad films, reels, VFX and photography that stop the scroll and tell your story.",
    lead: { strong: "From concept and script to shoot, edit and grade,", rest: "we produce the films and pictures your brand needs, made for where they will be watched." },
    headline: "Content that stops the scroll and tells your story.",
    intro:
      "From concept and script to shoot, edit and final grade, we produce the films and pictures your brand needs. We plan every piece around where it will be watched, so it lands just as well on a reel as on a billboard.",
    offerings: [
      { name: "Ad films & brand videos", description: "Commercials and brand films, from script and storyboard to final cut." },
      { name: "Reels & short-form", description: "Vertical videos made for Instagram, YouTube Shorts and the way people scroll." },
      { name: "VFX & CGI", description: "3D product visuals, motion graphics and effects that would be impossible to shoot." },
      { name: "Photography", description: "Product, lifestyle and corporate photography with a consistent look." },
    ],
    stack: ["Cinema cameras", "Drone footage", "Premiere Pro", "DaVinci Resolve", "After Effects", "Blender", "Cinema 4D"],
    process: [
      { title: "Concept", description: "The idea, script and storyboard, shaped around your goal and audience." },
      { title: "Pre-production", description: "Locations, cast, crew and a shot list, so the shoot day runs smoothly." },
      { title: "Shoot", description: "A focused production day with the right crew and equipment." },
      { title: "Post", description: "Edit, colour, sound and effects, delivered in every format you need." },
    ],
    work: [
      { slug: "funfee", client: "Funfee", scope: "Launch reels" },
      { slug: "blaupunkt", client: "Blaupunkt EV", scope: "Product visuals" },
    ],
    videoSrc: "/videos/services/media.mp4",
    imageSrc: "/images/services/service-film.jpg",
    imageAlt: "Media and film production set",
    objectPosition: "62% 42%",
  },
];

export function getPillar(slug: string): ServicePillar | undefined {
  return SERVICE_PILLARS.find((pillar) => pillar.slug === slug);
}
