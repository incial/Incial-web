import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Careers",
  description:
    "Join Incial. Explore open roles and grow your career with a creative digital agency building brands and products.",
  alternates: { canonical: "/careers" },
  ...socialMetadata({
    title: "Careers at Incial",
    url: "/careers",
    description:
      "Join Incial. Explore open roles and grow your career with a creative digital agency building brands and products.",
  }),
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
