"use client";

import { useEffect, useState } from "react";
import { fetchCachedJson } from "@/lib/publicCache";
import type { SectionsMap } from "@/lib/sectionVisibility";

/** How long a visitor keeps the switches before asking again (a short time, so an admin change shows up soon). */
const SECTIONS_TTL_MS = 60 * 1000;

interface SectionsPayload {
  sections?: Array<{ id: string; enabled: boolean }>;
}

/** Admin visibility toggles by section id; empty until loaded (treat missing ids as visible). */
export function useSectionsConfig(): SectionsMap {
  const [config, setConfig] = useState<SectionsMap>({});

  useEffect(() => {
    let cancelled = false;
    fetchCachedJson<SectionsPayload>("/api/admin/sections", SECTIONS_TTL_MS).then((payload) => {
      if (cancelled || !payload) return;
      setConfig(Object.fromEntries((payload.sections ?? []).map((s) => [s.id, s.enabled])));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return config;
}
