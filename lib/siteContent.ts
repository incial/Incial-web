import type { CareersContent, HomeContent, HomePillarContent, SiteContent, SocialPlatform } from "@/lib/dataLoader";
import { SERVICE_PILLARS, type ServicePillar } from "@/lib/servicePillars";

/**
 * The defaults for the admin-edited site details (/admin/site), home page media (/admin/home) and
 * careers (/admin/careers): what the site shows before anything is saved, and whenever a saved field
 * is left empty. They match data/site.json, data/home.json and data/careers.json. Client-safe.
 */

export const SOCIAL_PLATFORMS: readonly SocialPlatform[] = ["LinkedIn", "Instagram", "Facebook", "X", "WhatsApp", "YouTube"];

export const DEFAULT_SITE: SiteContent = {
  contact: {
    email: "hello@incial.in",
    phone: "+91 90745 49901",
    whatsapp: "https://wa.me/919074549901",
    location: "Kanjirappally, Kerala, India",
  },
  careersEmail: "careers@incial.in",
  productsEmail: "",
  legalEmail: "",
  careersLinkedIn: "https://linkedin.com/company/incial",
  social: [
    { platform: "LinkedIn", url: "https://www.linkedin.com/company/incial/" },
    { platform: "Instagram", url: "https://www.instagram.com/incial.in" },
    { platform: "Facebook", url: "https://www.facebook.com/profile.php?id=61571585243145" },
    { platform: "X", url: "https://x.com/incial" },
    { platform: "WhatsApp", url: "https://wa.me/+919074549901" },
  ],
};

/** The parts of a pillar the admin can change, taken from its built-in definition. */
function pillarContent(pillar: ServicePillar): HomePillarContent {
  return {
    slug: pillar.slug,
    title: pillar.title,
    summary: pillar.summary,
    imageSrc: pillar.imageSrc,
    imageAlt: pillar.imageAlt,
    videoSrc: pillar.videoSrc,
    position: pillar.objectPosition,
    work: pillar.work.map((item) => ({ ...item })),
  };
}

export const DEFAULT_HOME: HomeContent = {
  letteringPhotos: [
    { id: "agency", src: "/images/services/service-agency.jpg", position: "50% 38%" },
    { id: "ux", src: "/images/services/service-ux.jpg", position: "center" },
    { id: "monitor", src: "/images/services/service-monitor.jpg", position: "50% 42%" },
    { id: "film", src: "/images/services/service-film.jpg", position: "62% 42%" },
    { id: "web", src: "/images/services/service-web.jpg", position: "center" },
    { id: "mobile", src: "/images/services/service-mobile.jpg", position: "center" },
    { id: "analytics", src: "/images/services/service-analytics.jpg", position: "center" },
    { id: "strategy", src: "/images/services/service-strategy.jpg", position: "50% 35%" },
  ],
  pillars: SERVICE_PILLARS.map(pillarContent),
  stories: [
    {
      id: "homescapes",
      slug: "homescapes",
      client: "Homescapes",
      scope: "E-commerce & Identity",
      badge: "Case study",
      metric: "Offline to D2C Shopify launch",
      imageSrc: "/images/case1.webp",
      videoSrc: "/videos/cases/homescapes.mp4",
      logoSrc: "/clients/homescapes.png",
      position: "center",
    },
    {
      id: "funfee",
      slug: "funfee",
      client: "Funfee",
      scope: "Social Media & Launch",
      badge: "Brand launch",
      metric: "4.6M+ views · 18k followers",
      imageSrc: "/images/services/service-film.jpg",
      videoSrc: "/videos/cases/funfee.mp4",
      logoSrc: "/clients/funfee.png",
      position: "60% 35%",
    },
    {
      id: "datalabs",
      slug: "datalabs",
      client: "DataLabs",
      scope: "AI Brand Identity",
      badge: "Brand system",
      metric: "Global U.S. AI positioning",
      imageSrc: "/images/services/service-monitor.jpg",
      videoSrc: "/videos/cases/datalabs.mp4",
      logoSrc: "/clients/datalabs.png",
      position: "50% 38%",
    },
    {
      id: "blaupunkt",
      slug: "blaupunkt",
      client: "Blaupunkt EV",
      scope: "Web Design & Dev",
      badge: "Enterprise web",
      metric: "EV digital flagship",
      imageSrc: "/images/services/service-web.jpg",
      videoSrc: "/videos/cases/blaupunkt.mp4",
      logoSrc: "/clients/blaupunkt.png",
      position: "center",
    },
  ],
};

/** The email shown on the Products page: its own one, or the contact email. */
export function productsEmail(site: SiteContent): string {
  return site.productsEmail || site.contact.email;
}

/** The email for privacy and terms questions: its own one, or the contact email. */
export function legalEmail(site: SiteContent): string {
  return site.legalEmail || site.contact.email;
}

/** The call link for a phone number as it reads ("+91 90745 49901" → "tel:+919074549901"). */
export function phoneHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : "";
}

/**
 * Saved site details over the defaults: any empty field (or list) falls back to its default. The
 * per-purpose emails stay as saved (empty meaning "use the contact email"); read them through
 * `productsEmail()` / `legalEmail()`.
 */
export function mergeSite(saved: Partial<SiteContent> | null | undefined): SiteContent {
  if (!saved) return DEFAULT_SITE;
  const contact = saved.contact ?? DEFAULT_SITE.contact;
  return {
    contact: {
      email: contact.email || DEFAULT_SITE.contact.email,
      phone: contact.phone || DEFAULT_SITE.contact.phone,
      whatsapp: contact.whatsapp || DEFAULT_SITE.contact.whatsapp,
      location: contact.location || DEFAULT_SITE.contact.location,
    },
    careersEmail: saved.careersEmail || DEFAULT_SITE.careersEmail,
    productsEmail: saved.productsEmail ?? "",
    legalEmail: saved.legalEmail ?? "",
    careersLinkedIn: saved.careersLinkedIn || DEFAULT_SITE.careersLinkedIn,
    social: saved.social && saved.social.length > 0 ? saved.social : DEFAULT_SITE.social,
  };
}

/**
 * Saved home media over the defaults. The lettering needs photos to rotate through and the
 * testimonials their story cards, so an empty list falls back to the defaults; each pillar is
 * matched to its built-in one by slug, with empty fields kept from the default.
 */
export function mergeHome(saved: Partial<HomeContent> | null | undefined): HomeContent {
  if (!saved) return DEFAULT_HOME;
  const savedPillars = saved.pillars ?? [];
  return {
    letteringPhotos: saved.letteringPhotos && saved.letteringPhotos.length > 0 ? saved.letteringPhotos : DEFAULT_HOME.letteringPhotos,
    stories: saved.stories && saved.stories.length > 0 ? saved.stories : DEFAULT_HOME.stories,
    pillars: DEFAULT_HOME.pillars.map((fallback) => {
      const pillar = savedPillars.find((item) => item.slug === fallback.slug);
      if (!pillar) return fallback;
      return {
        slug: fallback.slug,
        title: pillar.title || fallback.title,
        summary: pillar.summary || fallback.summary,
        imageSrc: pillar.imageSrc || fallback.imageSrc,
        imageAlt: pillar.imageAlt || fallback.imageAlt,
        videoSrc: pillar.videoSrc || fallback.videoSrc,
        position: pillar.position || fallback.position,
        work: pillar.work ?? fallback.work,
      };
    }),
  };
}

/** A built-in pillar with the admin's changes (title, summary, picture, clip, crop, case links) applied. */
export function withPillarContent(pillar: ServicePillar, home: HomeContent): ServicePillar {
  const content = home.pillars.find((item) => item.slug === pillar.slug);
  if (!content) return pillar;
  return {
    ...pillar,
    title: content.title,
    summary: content.summary,
    imageSrc: content.imageSrc,
    imageAlt: content.imageAlt,
    videoSrc: content.videoSrc,
    objectPosition: content.position,
    work: content.work,
  };
}

export const DEFAULT_CAREERS: CareersContent = {
  roles: [],
  perks: [
    "Flexible hours & remote-friendly workflows",
    "LearnTogether sessions & growth mentorship",
    "Health and wellness support",
    "Team outings, events & milestone celebrations",
    "Modern tools, AI & design stack access",
    "High-trust, collaborative studio culture",
  ],
};

/** Saved careers content over the defaults (no saved perks keeps the built-in ones). */
export function mergeCareers(saved: Partial<CareersContent> | null | undefined): CareersContent {
  if (!saved) return DEFAULT_CAREERS;
  return {
    roles: saved.roles ?? [],
    perks: saved.perks && saved.perks.length > 0 ? saved.perks : DEFAULT_CAREERS.perks,
  };
}
