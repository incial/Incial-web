import type { Metadata } from "next";
import { loadCaseStudiesData } from "@/lib/dataLoader";
import CaseStudiesClient from "./CaseStudiesClient";
import { socialMetadata } from "@/lib/seo";

// Always read the latest admin-saved data so images match the backend.
export const dynamic = "force-dynamic";
export const revalidate = 0;

// Predefined banner used until one is uploaded in the admin panel.

export const metadata: Metadata = {
  title: "Case Studies: Branding, Web & Marketing Work",
  description:
    "Explore Incial's case studies — real brands, real challenges and the digital solutions that made an impact.",
  alternates: { canonical: "/case-studies" },
  ...socialMetadata({
    title: "Incial Case Studies",
    url: "/case-studies",
    description:
      "Explore Incial's case studies — real brands, real challenges and the digital solutions that made an impact.",
  }),
};

export default async function CaseStudiesPage() {
  const data = await loadCaseStudiesData();
  const caseStudies = data.cases.filter((c) => c.slug);

  return (
    <CaseStudiesClient
      caseStudies={caseStudies}
    />
  );
}
