import type { Metadata, Viewport } from "next";
import { Poppins, Noto_Sans } from "next/font/google";
import "./globals.css";
import CaseZoomOverlay from "@/components/features/case-studies/ZoomOverlay";
import { DEFAULT_SHARE_IMAGE, SITE_URL } from "@/lib/seo";
import { KEY_PAGES, SITE_DESCRIPTION, SITE_NAME, loadSiteDetails, siteJsonLd } from "@/lib/agentContent";
import { SERVICE_PILLARS } from "@/lib/servicePillars";
import WebMcpTools from "@/components/features/agents/WebMcpTools";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const notoSans = Noto_Sans({
  variable: "--font-noto-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Incial — We Build Brand, Business & Beyond",
    template: "%s | Incial",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    url: "/",
    title: "Incial — We Build Brand, Business & Beyond",
    description: SITE_DESCRIPTION,
    images: [DEFAULT_SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Incial — We Build Brand, Business & Beyond",
    description: SITE_DESCRIPTION,
    images: [DEFAULT_SHARE_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // the business details (admin-edited at /admin/site) for the structured data and the agent tools
  const site = await loadSiteDetails();
  return (
    <html lang="en" className="h-full w-full" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${poppins.variable} ${notoSans.variable} font-sans antialiased h-full w-full`}
      >
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (sessionStorage.getItem('initial-load-done')) {
                  document.documentElement.classList.add('initial-load-done');
                }
              } catch (e) {}
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: siteJsonLd(site) }}
        />
        {children}
        <WebMcpTools
          contact={site.contact}
          pages={KEY_PAGES}
          services={SERVICE_PILLARS.map((pillar) => ({ name: pillar.label, summary: pillar.summary, path: `/services/${pillar.slug}` }))}
        />
        <CaseZoomOverlay />
      </body>
    </html>
  );
}
