import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PillarPage from "@/components/features/services/PillarPage";
import { readContent } from "@/lib/contentStore";
import type { HomeContent } from "@/lib/dataLoader";
import { SERVICE_PILLARS, getPillar, type ServicePillar } from "@/lib/servicePillars";
import { mergeHome, withPillarContent } from "@/lib/siteContent";

interface PageProps {
  params: Promise<{ pillar: string }>;
}

// one page per service pillar, built ahead of time; any other path under /services/ is a 404
export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICE_PILLARS.map((pillar) => ({ pillar: pillar.slug }));
}

/** The pillar with the admin's changes from /admin/home (its built-in version if they cannot be read). */
async function loadPillar(slug: string): Promise<ServicePillar | undefined> {
  const pillar = getPillar(slug);
  if (!pillar) return undefined;
  const saved = await readContent<HomeContent>("home").catch(() => null);
  return withPillarContent(pillar, mergeHome(saved?.data));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const pillar = await loadPillar((await params).pillar);
  if (!pillar) return { title: "Service Not Found", robots: { index: false } };
  const url = `/services/${pillar.slug}`;
  return {
    title: `${pillar.label} Services`,
    description: pillar.summary,
    alternates: { canonical: url },
    openGraph: { url, title: `${pillar.label} | Incial`, description: pillar.summary, images: [{ url: pillar.imageSrc, alt: pillar.imageAlt }] },
  };
}

export default async function ServicePillarPage({ params }: PageProps) {
  const pillar = await loadPillar((await params).pillar);
  if (!pillar) notFound();
  return <PillarPage pillar={pillar} />;
}
