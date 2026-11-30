import { notFound } from "next/navigation";
import { loadCaseStudiesData, type CaseStudy } from "@/lib/dataLoader";
import { absoluteUrl, breadcrumbJsonLd, jsonLdString, metaDescription, socialMetadata } from "@/lib/seo";
import ClientWrapper from "./ClientWrapper";
import CaseStudyDetail from "@/components/features/case-studies/CaseStudyDetail";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const data = await loadCaseStudiesData();
  return data.cases
    .filter((c) => c.slug)
    .map((c) => ({
      slug: c.slug,
    }));
}

// Built ahead of time so opening a project is instant; saving in the admin panel refreshes these pages.

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const data = await loadCaseStudiesData();
  const caseStudy = data.cases.find((c) => c.slug === slug);
  if (!caseStudy) return { title: "Case Study Not Found", robots: { index: false } };
  const image = caseStudy.heroImage || caseStudy.coverImage;
  const url = `/case-studies/${caseStudy.slug}`;
  const description = caseStudyDescription(caseStudy);
  return {
    title: caseStudyTitle(caseStudy),
    description,
    alternates: { canonical: url },
    ...socialMetadata({
      title: `${caseStudy.title} | Incial Case Study`,
      url,
      description,
      type: "article",
      image: image ? { url: image, alt: caseStudy.title } : undefined,
    }),
  };
}

/** Titles longer than this already describe the project, so they skip the "Case Study" suffix. */
const MAX_TITLE_FOR_SUFFIX = 40;

/** The search title: short project names say what the page is ("Homescapes Case Study"). */
function caseStudyTitle(study: CaseStudy): string {
  return study.title.length <= MAX_TITLE_FOR_SUFFIX ? `${study.title} Case Study` : study.title;
}

/** The search description: the opening quote (the fullest one-paragraph pitch), cut to fit. */
function caseStudyDescription(study: CaseStudy): string {
  return metaDescription(study.heroQuote || study.introduction || study.summary || study.title);
}

/** Structured data for the project page: where it sits on the site, and the work itself. */
function caseStudyJsonLd(study: CaseStudy): string[] {
  const path = `/case-studies/${study.slug}`;
  const image = study.heroImage || study.coverImage;
  const work = jsonLdString({
    "@type": "CreativeWork",
    "@id": absoluteUrl(`${path}#work`),
    name: study.title,
    headline: study.title,
    description: caseStudyDescription(study),
    url: absoluteUrl(path),
    ...(image ? { image: absoluteUrl(image) } : {}),
    ...(study.year ? { dateCreated: study.year } : {}),
    ...(study.tags?.length ? { keywords: study.tags.join(", ") } : {}),
    genre: study.category,
    creator: { "@id": absoluteUrl("/#organization") },
    ...(study.client ? { sourceOrganization: { "@type": "Organization", name: study.client } } : {}),
    ...(study.location ? { locationCreated: { "@type": "Place", name: study.location } } : {}),
  });
  const trail = breadcrumbJsonLd(
    [
      { label: "Home", href: "/" },
      { label: "Case studies", href: "/case-studies" },
      { label: study.title },
    ],
    path,
  );
  return [trail, work];
}

export default async function CaseStudyDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await loadCaseStudiesData();
  const caseStudy = data.cases.find((c) => c.slug === slug);

  if (!caseStudy) notFound();

  // the neighbours, so the page can offer Previous and Next (wrapping around at the ends)
  const projects = data.cases.filter((c) => c.slug);
  const at = projects.findIndex((c) => c.slug === caseStudy.slug);
  const previous = projects.length > 1 ? projects[(at - 1 + projects.length) % projects.length] : undefined;
  const next = projects.length > 1 ? projects[(at + 1) % projects.length] : undefined;

  return (
    <ClientWrapper>
      {caseStudyJsonLd(caseStudy).map((json, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
      ))}
      <CaseStudyDetail
        study={caseStudy}
        previous={previous && { slug: previous.slug, title: previous.title }}
        next={next && { slug: next.slug, title: next.title }}
      />
    </ClientWrapper>
  );
}
