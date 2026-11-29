import { permanentRedirect } from "next/navigation";

/**
 * There is no separate services page any more: the services live on the home page (the "Four
 * crafts, one roof." section), and each pillar has its own page under /services/[pillar]. Old
 * links to /services land on that home section.
 */
export default function ServicesPage(): never {
  // permanent (308), so search engines move any old /services links to the home page for good
  permanentRedirect("/#what-we-do");
}
