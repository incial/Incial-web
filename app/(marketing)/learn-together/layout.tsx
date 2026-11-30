import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Learn Together",
  description:
    "Incial's learning programs and training initiatives — learn, build and grow together with our team.",
  alternates: { canonical: "/learn-together" },
  ...socialMetadata({
    title: "Learn Together with Incial",
    url: "/learn-together",
    description: "Incial's learning programs and training initiatives — learn, build and grow together with our team.",
  }),
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
