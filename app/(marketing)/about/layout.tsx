import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Meet the team behind Incial, our story, purpose, awards and the impact we create for brands and businesses.",
  alternates: { canonical: "/about" },
  ...socialMetadata({
    title: "About Incial",
    url: "/about",
    description:
      "Meet the team behind Incial, our story, purpose, awards and the impact we create for brands and businesses.",
  }),
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
