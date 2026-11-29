"use client";

import { useEffect, useState } from "react";
import { fetchCachedJson } from "@/lib/publicCache";
import { normalizeImageUrl } from "@/lib/imageUtils";
import type { LearnTogetherData } from "@/lib/dataLoader";

const EMPTY_COMMUNITY = { title: "", text: "", buttonLabel: "", url: "" };
const EMPTY_SESSION = { title: "", date: "", location: "", text: "", buttonLabel: "", url: "", img: "", enabled: true };

/** Image addresses tidied the same way as the rest of the site's CMS pictures. */
function tidy(data: LearnTogetherData): LearnTogetherData {
  return {
    stats: (data.stats ?? []).filter((stat) => stat.value && stat.label),
    gallery: (data.gallery ?? []).map((photo) => ({ ...photo, img: normalizeImageUrl(photo.img) })).filter((photo) => photo.img),
    // switched-off events (enabled: false) stay in the admin but are left off the page
    events: (data.events ?? [])
      .map((event) => ({ ...event, img: normalizeImageUrl(event.img) }))
      .filter((event) => event.title && event.enabled !== false),
    testimonials: (data.testimonials ?? []).map((item) => ({ ...item, img: normalizeImageUrl(item.img) })).filter((item) => item.quote && item.name),
    community: { ...EMPTY_COMMUNITY, ...data.community },
    session: { ...EMPTY_SESSION, ...data.session, img: normalizeImageUrl(data.session?.img ?? "") },
    testimonialLayout: data.testimonialLayout === "marquee" || data.testimonialLayout === "spotlight" ? data.testimonialLayout : "chat",
  };
}

/**
 * The admin-edited LearnTogether content (gallery, events, testimonials, numbers, community link,
 * the session open for registration),
 * or null until it has loaded (or when there is none).
 */
export function useLearnTogetherContent(): LearnTogetherData | null {
  const [content, setContent] = useState<LearnTogetherData | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchCachedJson<LearnTogetherData>("/api/admin/learntogether")
      .then((data) => {
        if (!cancelled && data) setContent(tidy(data));
      })
      .catch((error: unknown) => {
        console.error("LearnTogether content could not be loaded", error);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return content;
}
