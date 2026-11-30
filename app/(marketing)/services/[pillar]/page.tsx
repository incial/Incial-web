import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PillarPage from "@/components/features/services/PillarPage";
import { readContent } from "@/lib/contentStore";
import type { HomeContent } from "@/lib/dataLoader";
import { SERVICE_PILLARS, getPillar, type ServicePillar } from "@/lib/servicePillars";
import { absoluteUrl, jsonLdString, socialMetadata } from "@/lib/seo";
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
    ...socialMetadata({
      title: `${pillar.label} Services | Incial`,
      url,
      description: pillar.summary,
      image: { url: pillar.imageSrc, alt: pillar.imageAlt },
    }),
  };
}

/** schema.org Service for the pillar, offered by the business described in the site-wide graph. */
function serviceJsonLd(pillar: ServicePillar): string {
  return jsonLdString({
    "@type": "Service",
    "@id": absoluteUrl(`/services/${pillar.slug}#service`),
    name: `${pillar.label} services`,
    serviceType: pillar.label,
    description: pillar.summary,
    url: absoluteUrl(`/services/${pillar.slug}`),
    image: absoluteUrl(pillar.imageSrc),
    provider: { "@id": absoluteUrl("/#organization") },
    areaServed: "Worldwide",
  });
}

export default async function ServicePillarPage({ params }: PageProps) {
  const pillar = await loadPillar((await params).pillar);
  if (!pillar) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serviceJsonLd(pillar) }} />
      <PillarPage pillar={pillar} />
    </>
  );
}
