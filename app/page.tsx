import HomeEntry from "@/components/features/home/HomeEntry";
import { homeJsonLd } from "@/lib/agentContent";

/** Re-read the services, products and case studies described in the structured data hourly. */
export const revalidate = 3600;

/** The home page: its structured data (services, products, case studies), then the page itself. */
export default async function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: await homeJsonLd() }} />
      <HomeEntry />
    </>
  );
}
