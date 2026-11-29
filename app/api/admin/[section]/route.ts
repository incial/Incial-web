import { NextRequest, NextResponse } from "next/server";
import { validateAdminAuth } from "@/lib/adminAuth";
import { revalidatePath } from "next/cache";
import { CONTENT_KEYS, readContent, writeContent, type ContentKey } from "@/lib/contentStore";
import { validateLearnTogetherData } from "@/lib/learnTogetherValidation";
import { validateCareersContent, validateHomeContent, validateSiteContent } from "@/lib/siteContentValidation";

export const dynamic = "force-dynamic";

const ALLOWED_SECTIONS: readonly string[] = CONTENT_KEYS;

type BlogCategory = "popular" | "newest";

interface ValidationError {
  path: string;
  message: string;
}

interface BlogPost {
  id: number;
  slug: string;
  title: string;
  author: string;
  mins: number;
  date: string;
  image: string;
  images?: string[];
  category: BlogCategory;
  content?: string;
}

interface BlogsData {
  heroBanner?: string;
  popularPosts: BlogPost[];
  newestPosts: BlogPost[];
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function validateBlogPost(
  raw: unknown,
  index: number,
  category: BlogCategory,
  errors: ValidationError[]
): BlogPost | null {
  const pathPrefix = `${category}Posts[${index}]`;
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;

  if (!raw || typeof raw !== "object") {
    errors.push({
      path: pathPrefix,
      message: "Post must be an object.",
    });
    return null;
  }

  const id = Number(obj.id);
  if (!Number.isInteger(id) || id <= 0) {
    errors.push({
      path: `${pathPrefix}.id`,
      message: "id must be a positive integer.",
    });
  }

  const rawSlug = typeof obj.slug === "string" ? obj.slug.trim() : "";
  if (!rawSlug) {
    errors.push({
      path: `${pathPrefix}.slug`,
      message: "slug is required.",
    });
  }
  const normalizedSlug = slugify(rawSlug);
  if (rawSlug && rawSlug !== normalizedSlug) {
    errors.push({
      path: `${pathPrefix}.slug`,
      message: "slug must be lowercase and URL-safe (letters, numbers, hyphens).",
    });
  }

  const title = typeof obj.title === "string" ? obj.title.trim() : "";
  if (!title) {
    errors.push({
      path: `${pathPrefix}.title`,
      message: "title is required.",
    });
  }

  const author = typeof obj.author === "string" ? obj.author.trim() : "";
  if (!author) {
    errors.push({
      path: `${pathPrefix}.author`,
      message: "author is required.",
    });
  }

  const mins = Number(obj.mins);
  if (!Number.isInteger(mins) || mins <= 0) {
    errors.push({
      path: `${pathPrefix}.mins`,
      message: "mins must be a positive integer.",
    });
  }

  const date = typeof obj.date === "string" ? obj.date.trim() : "";
  if (!date) {
    errors.push({
      path: `${pathPrefix}.date`,
      message: "date is required.",
    });
  }

  const image = typeof obj.image === "string" ? obj.image.trim() : "";
  if (!image) {
    errors.push({
      path: `${pathPrefix}.image`,
      message: "image is required.",
    });
  }

  let images: string[] = [];
  if (typeof obj.images !== "undefined") {
    if (!Array.isArray(obj.images)) {
      errors.push({
        path: `${pathPrefix}.images`,
        message: "images must be an array of image URLs.",
      });
    } else {
      images = obj.images
        .map((item, imageIndex) => {
          const value = typeof item === "string" ? item.trim() : "";
          if (!value) {
            errors.push({
              path: `${pathPrefix}.images[${imageIndex}]`,
              message: "Each gallery image must be a non-empty URL.",
            });
          }
          return value;
        })
        .filter(Boolean);
    }
  }

  const incomingCategory = typeof obj.category === "string" ? obj.category.trim() : "";
  if (incomingCategory && incomingCategory !== category) {
    errors.push({
      path: `${pathPrefix}.category`,
      message: `category must be "${category}" in this list.`,
    });
  }

  if (errors.some((e) => e.path.startsWith(pathPrefix))) {
    return null;
  }

  return {
    id,
    slug: rawSlug,
    title,
    author,
    mins,
    date,
    image,
    images,
    category,
    content: typeof obj.content === "string" ? obj.content : "",
  };
}

function validateBlogsData(input: unknown): {
  data: BlogsData | null;
  errors: ValidationError[];
} {
  const errors: ValidationError[] = [];
  const body = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;

  if (!Array.isArray(body.popularPosts)) {
    errors.push({
      path: "popularPosts",
      message: "popularPosts must be an array.",
    });
  }
  if (!Array.isArray(body.newestPosts)) {
    errors.push({
      path: "newestPosts",
      message: "newestPosts must be an array.",
    });
  }

  const rawObj = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const heroBanner =
    typeof rawObj.heroBanner === "string" && rawObj.heroBanner.trim().length > 0
      ? rawObj.heroBanner.trim()
      : undefined;
  const popularInput = Array.isArray(rawObj.popularPosts) ? rawObj.popularPosts : [];
  const newestInput = Array.isArray(rawObj.newestPosts) ? rawObj.newestPosts : [];

  const popularPosts = popularInput
    .map((post, index) => validateBlogPost(post, index, "popular", errors))
    .filter((post): post is BlogPost => post !== null);
  const newestPosts = newestInput
    .map((post, index) => validateBlogPost(post, index, "newest", errors))
    .filter((post): post is BlogPost => post !== null);

  const allPosts = [...popularPosts, ...newestPosts];
  const seenSlugs = new Set<string>();
  const seenIds = new Set<number>();

  allPosts.forEach((post) => {
    if (seenSlugs.has(post.slug)) {
      errors.push({
        path: "slug",
        message: `Duplicate slug found: "${post.slug}". Slugs must be unique.`,
      });
    }
    seenSlugs.add(post.slug);

    if (seenIds.has(post.id)) {
      errors.push({
        path: "id",
        message: `Duplicate id found: ${post.id}. ids must be unique.`,
      });
    }
    seenIds.add(post.id);
  });

  // a post belongs to one list only: the same id, address or title may not be in both Popular and Newest
  const popularKeys = new Set(popularPosts.flatMap((post) => [`id:${post.id}`, `slug:${post.slug}`, `title:${post.title.trim().toLowerCase()}`]));
  newestPosts.forEach((post, index) => {
    const matches =
      popularKeys.has(`id:${post.id}`) || popularKeys.has(`slug:${post.slug}`) || popularKeys.has(`title:${post.title.trim().toLowerCase()}`);
    if (matches) {
      errors.push({
        path: `newestPosts[${index}]`,
        message: `"${post.title}" is already in the Popular list. A post can only be in one list.`,
      });
    }
  });

  if (errors.length > 0) {
    return { data: null, errors };
  }

  return {
    data: {
      heroBanner,
      popularPosts,
      newestPosts,
    },
    errors,
  };
}

/** How many places the world map can show. */
const MAX_MAP_LOCATIONS = 60;

function validateTrustData(input: unknown): {
  data: {
    eyebrow: string;
    title: string;
    subtitle: string;
    stats: Array<{ id: string; value: string; label: string }>;
    locations?: Array<{ id: string; label: string; lat: number; lng: number }>;
  } | null;
  errors: ValidationError[];
} {
  const errors: ValidationError[] = [];
  const body = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;

  const eyebrow = typeof body.eyebrow === "string" ? body.eyebrow.trim() : "";
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const subtitle = typeof body.subtitle === "string" ? body.subtitle.trim() : "";

  if (!title) {
    errors.push({ path: "title", message: "Headline is required." });
  }

  if (!Array.isArray(body.stats)) {
    errors.push({ path: "stats", message: "stats must be an array." });
  }

  const rawStats = Array.isArray(body.stats) ? body.stats : [];
  const stats = rawStats.map((item, index) => {
    const obj = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
    if (!item || typeof item !== "object") {
      errors.push({ path: `stats[${index}]`, message: "Each stat must be an object." });
      return { id: String(index + 1), value: "", label: "" };
    }
    const id = typeof obj.id === "string" && obj.id.trim() ? obj.id.trim() : String(index + 1);
    const value = typeof obj.value === "string" ? obj.value.trim() : "";
    const label = typeof obj.label === "string" ? obj.label.trim() : "";
    if (!value) {
      errors.push({ path: `stats[${index}].value`, message: "Stat value is required." });
    }
    if (!label) {
      errors.push({ path: `stats[${index}].label`, message: "Stat label is required." });
    }
    return { id, value, label };
  });

  // the map's pins: optional (older saves have none), each a name and real coordinates
  let locations: Array<{ id: string; label: string; lat: number; lng: number }> | undefined;
  if (body.locations !== undefined) {
    if (!Array.isArray(body.locations)) {
      errors.push({ path: "locations", message: "locations must be an array." });
    } else {
      if (body.locations.length > MAX_MAP_LOCATIONS) {
        errors.push({ path: "locations", message: `At most ${MAX_MAP_LOCATIONS} places can be pinned.` });
      }
      locations = body.locations.slice(0, MAX_MAP_LOCATIONS).map((item, index) => {
        const obj = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
        const id = typeof obj.id === "string" && obj.id.trim() ? obj.id.trim().slice(0, 64) : String(index + 1);
        const label = (typeof obj.label === "string" ? obj.label.trim() : "").slice(0, 80) || "Pinned location";
        const lat = Number(obj.lat);
        const lng = Number(obj.lng);
        if (!Number.isFinite(lat) || lat < -90 || lat > 90) errors.push({ path: `locations[${index}].lat`, message: "Latitude must be between -90 and 90." });
        if (!Number.isFinite(lng) || lng < -180 || lng > 180) errors.push({ path: `locations[${index}].lng`, message: "Longitude must be between -180 and 180." });
        return { id, label, lat, lng };
      });
    }
  }

  if (errors.length > 0) {
    return { data: null, errors };
  }

  return {
    data: locations ? { eyebrow, title, subtitle, stats, locations } : { eyebrow, title, subtitle, stats },
    errors,
  };
}

const MAX_BODY_BYTES = 2 * 1024 * 1024; // 2 MB

/**
 * The request body as text, read piece by piece and given up (null) as soon as it passes `limit`
 * bytes, so an oversized upload is never held in memory whole.
 */
async function readBodyCapped(req: NextRequest, limit: number): Promise<string | null> {
  if (!req.body) return "";
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ section: string }> }
) {
  const { section } = await params;
  if (!ALLOWED_SECTIONS.includes(section)) {
    return NextResponse.json({ error: "Section not found" }, { status: 404 });
  }

  const fresh = req.nextUrl.searchParams.get("fresh") === "1";

  try {
    const record = await readContent<unknown>(section as ContentKey);
    if (!record) {
      return NextResponse.json({ error: "Section has no content yet" }, { status: 404 });
    }
    const body = JSON.stringify(record.data);
    const etag = `"${body.length}-${record.updatedAt ? record.updatedAt.getTime() : 0}"`;
    const cacheHeader = fresh
      ? "no-store, no-cache, must-revalidate, proxy-revalidate"
      : "public, max-age=60, stale-while-revalidate=300";

    if (!fresh && req.headers.get("if-none-match") === etag) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: etag,
          "Cache-Control": cacheHeader,
        },
      });
    }

    return new NextResponse(body, {
      headers: {
        "Content-Type": "application/json",
        ETag: etag,
        "Cache-Control": cacheHeader,
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to read data" }, { status: 500 });
  }
}

// LinkedIn CDN links are signed, expire within weeks and refuse hotlinking (403), so a photo
// saved from one silently breaks later. Images must be uploaded (ImageKit) instead.
const NON_PERSISTENT_IMAGE_HOSTS = ["media.licdn.com", "media-exp1.licdn.com"];

function findNonPersistentImages(value: unknown, path = ""): string[] {
  if (typeof value === "string") {
    try {
      const host = new URL(value).hostname;
      return NON_PERSISTENT_IMAGE_HOSTS.some((h) => host === h || host.endsWith(".licdn.com"))
        ? [path]
        : [];
    } catch {
      return [];
    }
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, i) => findNonPersistentImages(item, `${path}[${i}]`));
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) =>
      findNonPersistentImages(v, path ? `${path}.${k}` : k)
    );
  }
  return [];
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ section: string }> }
) {
  if (!(await validateAdminAuth(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { section } = await params;
  if (!ALLOWED_SECTIONS.includes(section)) {
    return NextResponse.json({ error: "Section not found" }, { status: 404 });
  }

  const declaredLength = Number(req.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }

  // the declared length can be missing or wrong (a chunked request), so the body is read with a cap
  // and abandoned as soon as it passes the limit, before anything is parsed
  const raw = await readBodyCapped(req, MAX_BODY_BYTES);
  if (raw === null) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Body must be valid JSON." }, { status: 400 });
  }

  try {
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Body must be a JSON object or array." },
        { status: 400 }
      );
    }
    let payload = body;

    if (section === "blogs") {
      const { data, errors } = validateBlogsData(body);
      if (errors.length > 0 || !data) {
        return NextResponse.json(
          {
            error: "Validation failed",
            details: errors,
          },
          { status: 400 }
        );
      }
      payload = data;
    }

    if (section === "learntogether") {
      const { data, errors } = validateLearnTogetherData(body);
      if (errors.length > 0 || !data) {
        return NextResponse.json({ error: "Validation failed", details: errors }, { status: 400 });
      }
      payload = data;
    }

    if (section === "site" || section === "home" || section === "careers") {
      const { data, errors } =
        section === "site" ? validateSiteContent(body) : section === "home" ? validateHomeContent(body) : validateCareersContent(body);
      if (errors.length > 0 || !data) {
        return NextResponse.json({ error: "Validation failed", details: errors }, { status: 400 });
      }
      payload = data;
    }

    if (section === "trust") {
      const { data, errors } = validateTrustData(body);
      if (errors.length > 0 || !data) {
        return NextResponse.json({ error: "Validation failed", details: errors }, { status: 400 });
      }
      payload = data;
    }

    if (section === "about" || section === "learntogether" || section === "home") {
      const bad = findNonPersistentImages(payload);
      if (bad.length > 0) {
        return NextResponse.json(
          {
            error:
              "Images hosted on LinkedIn expire and cannot be hot-linked. Upload the photo instead.",
            details: bad.map((path) => ({ path, message: "Expiring LinkedIn image URL." })),
          },
          { status: 400 }
        );
      }
    }

    // the shared content store: the database (or data/<section>.json when there is none)
    await writeContent(section as ContentKey, payload);

    // Revalidate paths for real-time frontend reflection
    if (section === "blogs") {
      revalidatePath("/blogs");
      revalidatePath("/blogs/[slug]", "page");
      revalidatePath("/sitemap.xml");
    } else if (section === "casestudies") {
      revalidatePath("/case-studies");
      revalidatePath("/case-studies/[slug]", "page");
      revalidatePath("/sitemap.xml");
    } else if (section === "about") {
      revalidatePath("/about");
    } else if (section === "services") {
      revalidatePath("/services");
    } else if (section === "products") {
      revalidatePath("/products");
    } else if (section === "learntogether") {
      revalidatePath("/learn-together");
    } else if (section === "site") {
      // contact details and social links appear in the header, menu and footer of every page
      revalidatePath("/", "layout");
    } else if (section === "home") {
      revalidatePath("/services/[pillar]", "page");
    } else if (section === "careers") {
      revalidatePath("/careers");
    }
    revalidatePath("/");
    // the agent summaries list services, products, case studies, posts and contact details
    revalidatePath("/llms.txt");
    revalidatePath("/index.md");

    const res = NextResponse.json({ ok: true });
    res.cookies.set("incial_cms_v", String(Date.now()), {
      path: "/",
      maxAge: 86400,
      sameSite: "lax",
    });
    return res;
  } catch (error) {
    // logged with its cause (for example the database being unreachable); the admin sees a plain message
    console.error(`Saving "${section}" failed:`, error);
    return NextResponse.json({ error: "Failed to save. Nothing was changed; please try again." }, { status: 500 });
  }
}
