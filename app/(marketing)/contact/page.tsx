import type { Metadata } from "next";
import HomeContact from "@/components/features/home/HomeContact";
import InfoPage from "@/components/features/legal/InfoPage";
import { SITE_URL, absoluteUrl, socialMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with Incial: email, phone, WhatsApp, or tell us about your project. We reply within 24 hours.",
  alternates: { canonical: "/contact" },
  ...socialMetadata({
    title: "Contact Incial",
    url: "/contact",
    description: "Get in touch with Incial: email, phone, WhatsApp, or tell us about your project. We reply within 24 hours.",
  }),
};

const contactPageJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: "Contact Incial",
  url: absoluteUrl("/contact"),
  about: { "@id": `${SITE_URL}/#organization` },
});

/** The contact page: the same reach-out pills and project form as the home page's contact section. */
export default function ContactPage() {
  return (
    <InfoPage title="Contact" tagline="Tell us what you are working on. We reply within 24 hours." footer={false}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: contactPageJsonLd }} />
      <div className="mt-16">
        <HomeContact />
      </div>
    </InfoPage>
  );
}
