import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { LegalDocument } from "@/components/features/legal/InfoPage";
import { loadSiteDetails } from "@/lib/agentContent";
import { legalEmail } from "@/lib/siteContent";
import { socialMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The terms that apply when you use incial.in, Incial's website.",
  alternates: { canonical: "/terms" },
  ...socialMetadata({ title: "Terms of Use | Incial", url: "/terms" }),
};

export const revalidate = 3600;

const UPDATED = "29 November 2026";

/** The website's terms of use (the site itself; client work is governed by each project's own agreement). */
export default async function TermsPage() {
  const address = legalEmail(await loadSiteDetails());
  const email = <a href={`mailto:${address}`}>{address}</a>;
  return (
    <InfoPage title="Terms of Use" tagline="The rules for using this website.">
      <LegalDocument
        updated={UPDATED}
        intro={
          <p>
            These terms apply to your use of incial.in (the &ldquo;website&rdquo;), run by Incial (&ldquo;we&rdquo;, &ldquo;us&rdquo;). By
            using the website you agree to them. If you do not agree, please do not use the website.
          </p>
        }
        sections={[
          {
            heading: "What these terms cover",
            body: (
              <p>
                These terms cover the website only. Work we do for clients, and the use of our software products
                such as WorkHub and StockFlow, is governed by the separate agreement or terms for that project or
                product.
              </p>
            ),
          },
          {
            heading: "Using the website",
            body: (
              <>
                <p>You may browse the website and share links to it. You agree not to:</p>
                <ul>
                  <li>use it for anything unlawful, or in a way that harms us or anyone else;</li>
                  <li>try to get into parts of it that are not public, such as the admin area, or disrupt how it works;</li>
                  <li>send spam, false information or harmful code through its forms;</li>
                  <li>copy large parts of it, or collect its content automatically, in ways that break our robots.txt.</li>
                </ul>
              </>
            ),
          },
          {
            heading: "Our content",
            body: (
              <p>
                The text, designs, logos, photographs, videos and case studies on the website belong to Incial or to
                the clients and creators who allow us to show them. You may not reuse them commercially without our
                written permission. Client names and logos are shown to describe our work together and remain the
                property of their owners.
              </p>
            ),
          },
          {
            heading: "Information on the website",
            body: (
              <p>
                We keep the website accurate and up to date, but it is provided &ldquo;as is&rdquo; for general
                information. It is not an offer or a contract: prices, timelines and the scope of any work are agreed
                in writing for each project.
              </p>
            ),
          },
          {
            heading: "Messages you send us",
            body: (
              <p>
                When you contact us through the website, you agree to give accurate details. How we handle them is set
                out in our <Link href="/privacy">Privacy Policy</Link>.
              </p>
            ),
          },
          {
            heading: "Links to other websites",
            body: (
              <p>
                The website links to other services, such as our social media pages, WhatsApp and our clients&rsquo;
                websites. We are not responsible for their content or how they handle your information.
              </p>
            ),
          },
          {
            heading: "Liability",
            body: (
              <p>
                As far as the law allows, we are not liable for any loss arising from your use of the website, or from
                it being unavailable. Nothing in these terms limits liability that cannot be limited by law.
              </p>
            ),
          },
          {
            heading: "Changes",
            body: (
              <p>
                We may update these terms from time to time. The date at the top shows when they last changed, and the
                version on this page is the one that applies.
              </p>
            ),
          },
          {
            heading: "Governing law",
            body: <p>These terms are governed by the laws of India.</p>,
          },
          {
            heading: "Contact",
            body: <p>Questions about these terms: {email}.</p>,
          },
        ]}
      />
    </InfoPage>
  );
}
