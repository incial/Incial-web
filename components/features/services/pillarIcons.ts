import { Clapperboard, Code2, PenTool, TrendingUp, type LucideIcon } from "lucide-react";
import type { PillarSlug } from "@/lib/servicePillars";

/** The icon for each service pillar (home cards and the pillar pages). */
export const PILLAR_ICONS: Record<PillarSlug, LucideIcon> = {
  technology: Code2,
  branding: PenTool,
  marketing: TrendingUp,
  media: Clapperboard,
};
