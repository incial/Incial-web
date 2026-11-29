"use client";

import { useEffect, useState } from "react";
import type { CareersContent, HomeContent, SiteContent } from "@/lib/dataLoader";
import { fetchCachedJson } from "@/lib/publicCache";
import { DEFAULT_CAREERS, DEFAULT_HOME, DEFAULT_SITE, mergeCareers, mergeHome, mergeSite } from "@/lib/siteContent";

/** Loads one admin-edited section, starting from its defaults so the page never waits on it. */
function useSection<T>(url: string, fallback: T, merge: (saved: Partial<T> | null) => T): T {
  const [content, setContent] = useState<T>(fallback);
  useEffect(() => {
    let cancelled = false;
    fetchCachedJson<Partial<T>>(url)
      .then((saved) => {
        if (!cancelled && saved) setContent(merge(saved));
      })
      .catch((error: unknown) => {
        // the defaults stay on screen; the page is still complete without the saved version
        console.error(`Content from ${url} could not be loaded`, error);
      });
    return () => {
      cancelled = true;
    };
  }, [url, merge]);
  return content;
}

/** The site details (contact, careers email, social links) edited at /admin/site. */
export function useSiteContent(): SiteContent {
  return useSection<SiteContent>("/api/admin/site", DEFAULT_SITE, mergeSite);
}

/** The home page media (lettering photos, service cards, case stories) edited at /admin/home. */
export function useHomeContent(): HomeContent {
  return useSection<HomeContent>("/api/admin/home", DEFAULT_HOME, mergeHome);
}

/** The open roles and perks edited at /admin/careers. */
export function useCareersContent(): CareersContent {
  return useSection<CareersContent>("/api/admin/careers", DEFAULT_CAREERS, mergeCareers);
}
