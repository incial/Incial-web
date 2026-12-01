import type { Metadata } from "next";
import InfoPage, { LegalDocument } from "@/components/features/legal/InfoPage";
import { loadSiteDetails } from "@/lib/agentContent";
import { legalEmail } from "@/lib/siteContent";
import { socialMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What personal information incial.in collects, why, and how you can control it.",
  alternates: { canonical: "/privacy" },
  ...socialMetadata({ title: "Privacy Policy | Incial", url: "/privacy" }),
};

export const revalidate = 3600;

const UPDATED = "29 November 2026";

/** How the website handles personal information (written from what the site actually does). */
export default async function PrivacyPage() {
  const site = await loadSiteDetails();
  const { contact, careersEmail } = site;
  const address = legalEmail(site);
  const email = <a href={`mailto:${address}`}>{address}</a>;
  return (
    <InfoPage title="Privacy Policy" tagline="What we collect, why, and what you can ask us to do with it.">
      <LegalDocument
        updated={UPDATED}
        intro={
          <p>
            This policy explains how Incial (&ldquo;we&rdquo;, &ldquo;us&rdquo;) handles personal information on
            incial.in. In short: we only collect what you choose to send us, we use it to reply to you, and we do not
            sell it or use it for advertising.
          </p>
        }
        sections={[
          {
            heading: "What we collect",
            body: (
              <>
                <p>
                  <strong>When you contact us.</strong> The contact form asks for your name, email address or phone
                  number, and optionally your company, what you need and a message. We receive exactly what you
                  type.
                </p>
                <p>
                  <strong>When you apply for a job.</strong> Applications are sent by email to {careersEmail}, with
                  whatever you choose to include, such as your CV.
                </p>
                <p>
                  <strong>When you browse.</strong> Our hosting provider keeps standard server logs (such as your IP
                  address, browser and the pages requested) to run and protect the website. To stop spam, the contact
                  form briefly keeps a count of messages per IP address in memory; it is not stored.
                </p>
              </>
            ),
          },
          {
            heading: "What we do not do",
            body: (
              <ul>
                <li>We do not use analytics or advertising trackers, and we do not set cookies for visitors.</li>
                <li>We do not sell, rent or share your information for marketing.</li>
              </ul>
            ),
          },
          {
            heading: "How we use it",
            body: (
              <p>
                We use your message and contact details to reply to you, discuss your project or application, and keep
                a record of our conversation. We rely on your consent, given when you send us the form or email, and on
                our legitimate interest in answering enquiries.
              </p>
            ),
          },
          {
            heading: "Who handles it for us",
            body: (
              <>
                <p>We use a small number of service providers, who process information only on our behalf:</p>
                <ul>
                  <li>a database provider (Neon), where contact form messages are stored;</li>
                  <li>an email delivery service (Resend), which sends each message to our team;</li>
                  <li>our web host (Hostinger) and file storage (Amazon Web Services), which run the website.</li>
                </ul>
                <p>Some of these providers store data outside India, including in the United States.</p>
              </>
            ),
          },
          {
            heading: "Your browser's storage",
            body: (
              <p>
                The website keeps a few things in your browser&rsquo;s own storage so it loads faster and does not
                repeat itself: copies of page content, and whether you have already seen the opening animation in this
                session. This stays on your device, is not sent to us, and is cleared with your browser&rsquo;s site
                data.
              </p>
            ),
          },
          {
            heading: "How long we keep it",
            body: (
              <p>
                We keep messages for as long as we need them to deal with your enquiry and keep our records, and delete
                them sooner if you ask.
              </p>
            ),
          },
          {
            heading: "Your choices and rights",
            body: (
              <p>
                You can ask us to tell you what information we hold about you, to correct it, or to delete it, and you
                can withdraw your consent at any time. Email {email} and we will respond promptly.
              </p>
            ),
          },
          {
            heading: "Changes",
            body: (
              <p>
                We may update this policy when the website changes. The date at the top shows when it last changed.
              </p>
            ),
          },
          {
            heading: "Contact",
            body: (
              <p>
                Questions or requests about your information: {email}, or {contact.phone}. Incial,{" "}
                {contact.location}.
              </p>
            ),
          },
        ]}
      />
    </InfoPage>
  );
}
