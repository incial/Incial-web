import type {
  CareerRole,
  CareersContent,
  HomeContent,
  HomePhoto,
  HomePillarContent,
  HomePillarLink,
  HomeStory,
  SiteContent,
  SocialLink,
  SocialPlatform,
} from "@/lib/dataLoader";
import { SERVICE_PILLARS } from "@/lib/servicePillars";
import { SOCIAL_PLATFORMS } from "@/lib/siteContent";

/** Checks and tidies the site details (/admin/site) and home media (/admin/home) before they are saved. */

export interface ContentValidationError {
  path: string;
  message: string;
}

type Errors = ContentValidationError[];
type Fields = Record<string, unknown>;

const SHORT = 120;
const MEDIUM = 300;
const URL_MAX = 1000;
const LIMITS = { social: 8, letteringPhotos: 16, stories: 8, work: 6, roles: 30, perks: 12 } as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** A case study's address: lowercase words joined by hyphens. */
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** A CSS object-position: a keyword pair or percentages, for example "center" or "50% 38%". */
const POSITION = /^(?:(?:center|top|bottom|left|right)(?:\s+(?:center|top|bottom|left|right))?|\d{1,3}%\s+\d{1,3}%)$/;

function asObject(value: unknown): Fields | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Fields) : null;
}

function text(fields: Fields, key: string, path: string, max: number, errors: Errors, required: boolean): string {
  const raw = fields[key];
  const value = typeof raw === "string" ? raw.trim() : "";
  if (raw !== undefined && typeof raw !== "string") errors.push({ path: `${path}.${key}`, message: `${key} must be text.` });
  else if (required && !value) errors.push({ path: `${path}.${key}`, message: `${key} is required.` });
  else if (value.length > max) errors.push({ path: `${path}.${key}`, message: `${key} must be at most ${max} characters.` });
  return value;
}

function isHttps(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

/** A file on this site ("/...") or an https:// address; never another scheme. */
function isMediaUrl(value: string): boolean {
  return (value.startsWith("/") && !value.startsWith("//")) || isHttps(value);
}

function media(fields: Fields, key: string, path: string, errors: Errors, required: boolean): string {
  const value = text(fields, key, path, URL_MAX, errors, required);
  if (value && !isMediaUrl(value)) errors.push({ path: `${path}.${key}`, message: "Upload the file, or use an https:// address." });
  return value;
}

function httpsLink(fields: Fields, key: string, path: string, errors: Errors, required: boolean): string {
  const value = text(fields, key, path, URL_MAX, errors, required);
  if (value && !isHttps(value)) errors.push({ path: `${path}.${key}`, message: "Use an https:// link." });
  return value;
}

function email(fields: Fields, key: string, path: string, errors: Errors, required = true): string {
  const value = text(fields, key, path, SHORT, errors, required);
  if (value && !EMAIL.test(value)) errors.push({ path: `${path}.${key}`, message: "Enter a valid email address." });
  return value;
}

function position(fields: Fields, path: string, errors: Errors): string {
  const value = text(fields, "position", path, 24, errors, false) || "center";
  if (!POSITION.test(value)) errors.push({ path: `${path}.position`, message: 'Use "center" or two percentages, for example "50% 40%".' });
  return value;
}

function slug(fields: Fields, path: string, errors: Errors): string {
  const value = text(fields, "slug", path, 80, errors, true);
  if (value && !SLUG.test(value)) errors.push({ path: `${path}.slug`, message: "Use the case study's address: lowercase words joined by hyphens." });
  return value;
}

function id(fields: Fields, path: string, errors: Errors): string {
  const raw = fields.id;
  const value = typeof raw === "string" || typeof raw === "number" ? String(raw).trim() : "";
  if (!value || value.length > 64) errors.push({ path: `${path}.id`, message: "id is required." });
  return value;
}

function list<T>(raw: unknown, key: string, limit: number, errors: Errors, read: (fields: Fields, path: string) => T): T[] {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) {
    errors.push({ path: key, message: `${key} must be a list.` });
    return [];
  }
  if (raw.length > limit) errors.push({ path: key, message: `At most ${limit} ${key} can be saved.` });
  return raw.slice(0, limit).flatMap((item, index) => {
    const fields = asObject(item);
    const path = `${key}[${index}]`;
    if (!fields) {
      errors.push({ path, message: "Each entry must be an object." });
      return [];
    }
    return [read(fields, path)];
  });
}

export function validateSiteContent(input: unknown): { data: SiteContent | null; errors: Errors } {
  const errors: Errors = [];
  const body = asObject(input);
  if (!body) return { data: null, errors: [{ path: "", message: "Body must be an object." }] };

  const contactFields = asObject(body.contact) ?? {};
  const contact = {
    email: email(contactFields, "email", "contact", errors),
    phone: text(contactFields, "phone", "contact", 40, errors, true),
    whatsapp: httpsLink(contactFields, "whatsapp", "contact", errors, true),
    location: text(contactFields, "location", "contact", SHORT, errors, true),
  };
  if (contact.phone && !/\d{6,}/.test(contact.phone.replace(/\D/g, ""))) {
    errors.push({ path: "contact.phone", message: "Enter a phone number with its digits." });
  }

  const social = list<SocialLink>(body.social, "social", LIMITS.social, errors, (fields, path) => {
    const platform = fields.platform;
    if (typeof platform !== "string" || !SOCIAL_PLATFORMS.includes(platform as SocialPlatform)) {
      errors.push({ path: `${path}.platform`, message: `platform must be one of ${SOCIAL_PLATFORMS.join(", ")}.` });
    }
    return { platform: platform as SocialPlatform, url: httpsLink(fields, "url", path, errors, true) };
  });

  const data: SiteContent = {
    contact,
    careersEmail: email(body, "careersEmail", "site", errors),
    // optional: empty uses the contact email
    productsEmail: email(body, "productsEmail", "site", errors, false),
    legalEmail: email(body, "legalEmail", "site", errors, false),
    careersLinkedIn: httpsLink(body, "careersLinkedIn", "site", errors, false),
    social,
  };
  return errors.length > 0 ? { data: null, errors } : { data, errors };
}

const PILLAR_SLUGS: readonly string[] = SERVICE_PILLARS.map((pillar) => pillar.slug);

export function validateHomeContent(input: unknown): { data: HomeContent | null; errors: Errors } {
  const errors: Errors = [];
  const body = asObject(input);
  if (!body) return { data: null, errors: [{ path: "", message: "Body must be an object." }] };

  const letteringPhotos = list<HomePhoto>(body.letteringPhotos, "letteringPhotos", LIMITS.letteringPhotos, errors, (fields, path) => ({
    id: id(fields, path, errors),
    src: media(fields, "src", path, errors, true),
    position: position(fields, path, errors),
  }));

  const pillars = list<HomePillarContent>(body.pillars, "pillars", PILLAR_SLUGS.length, errors, (fields, path) => {
    const pillarSlug = text(fields, "slug", path, 40, errors, true);
    if (pillarSlug && !PILLAR_SLUGS.includes(pillarSlug)) errors.push({ path: `${path}.slug`, message: `slug must be one of ${PILLAR_SLUGS.join(", ")}.` });
    return {
      slug: pillarSlug,
      title: text(fields, "title", path, 60, errors, true),
      summary: text(fields, "summary", path, MEDIUM, errors, true),
      imageSrc: media(fields, "imageSrc", path, errors, true),
      imageAlt: text(fields, "imageAlt", path, SHORT, errors, false),
      videoSrc: media(fields, "videoSrc", path, errors, false),
      position: position(fields, path, errors),
      work: list<HomePillarLink>(fields.work, `${path}.work`, LIMITS.work, errors, (link, linkPath) => ({
        slug: slug(link, linkPath, errors),
        client: text(link, "client", linkPath, 60, errors, true),
        scope: text(link, "scope", linkPath, 80, errors, false),
      })),
    };
  });

  const stories = list<HomeStory>(body.stories, "stories", LIMITS.stories, errors, (fields, path) => ({
    id: id(fields, path, errors),
    slug: slug(fields, path, errors),
    client: text(fields, "client", path, 60, errors, true),
    scope: text(fields, "scope", path, 80, errors, false),
    badge: text(fields, "badge", path, 30, errors, false),
    metric: text(fields, "metric", path, 80, errors, false),
    imageSrc: media(fields, "imageSrc", path, errors, true),
    videoSrc: media(fields, "videoSrc", path, errors, false),
    logoSrc: media(fields, "logoSrc", path, errors, false),
    position: position(fields, path, errors),
  }));

  const data: HomeContent = { letteringPhotos, pillars, stories };
  return errors.length > 0 ? { data: null, errors } : { data, errors };
}

/** A page on this site ("/...") or an https:// link. */
function isLink(value: string): boolean {
  return (value.startsWith("/") && !value.startsWith("//")) || isHttps(value);
}

export function validateCareersContent(input: unknown): { data: CareersContent | null; errors: Errors } {
  const errors: Errors = [];
  const body = asObject(input);
  if (!body) return { data: null, errors: [{ path: "", message: "Body must be an object." }] };

  const roles = list<CareerRole>(body.roles, "roles", LIMITS.roles, errors, (fields, path) => {
    const applyUrl = text(fields, "applyUrl", path, URL_MAX, errors, false);
    if (applyUrl && !isLink(applyUrl)) errors.push({ path: `${path}.applyUrl`, message: "Use an https:// link or a page on this site (/...)." });
    const enabled = fields.enabled;
    if (enabled !== undefined && typeof enabled !== "boolean") errors.push({ path: `${path}.enabled`, message: "enabled must be true or false." });
    return {
      id: id(fields, path, errors),
      title: text(fields, "title", path, SHORT, errors, true),
      department: text(fields, "department", path, 60, errors, false),
      location: text(fields, "location", path, 80, errors, false),
      type: text(fields, "type", path, 40, errors, false),
      applyUrl,
      enabled: enabled !== false,
    };
  });

  const perks: string[] = [];
  const rawPerks = body.perks;
  if (rawPerks !== undefined) {
    if (!Array.isArray(rawPerks)) {
      errors.push({ path: "perks", message: "perks must be a list." });
    } else {
      if (rawPerks.length > LIMITS.perks) errors.push({ path: "perks", message: `At most ${LIMITS.perks} perks can be saved.` });
      rawPerks.slice(0, LIMITS.perks).forEach((perk, index) => {
        const value = typeof perk === "string" ? perk.trim() : "";
        if (!value) errors.push({ path: `perks[${index}]`, message: "Each perk needs some text." });
        else if (value.length > SHORT) errors.push({ path: `perks[${index}]`, message: `A perk must be at most ${SHORT} characters.` });
        else perks.push(value);
      });
    }
  }

  const data: CareersContent = { roles, perks };
  return errors.length > 0 ? { data: null, errors } : { data, errors };
}
