import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Products: WorkHub & StockFlow",
  description:
    "WorkHub and StockFlow: software Incial designs, builds and runs to help businesses work smarter.",
  alternates: { canonical: "/products" },
  ...socialMetadata({
    title: "Products by Incial: WorkHub & StockFlow",
    url: "/products",
    description: "WorkHub and StockFlow: software Incial designs, builds and runs to help businesses work smarter.",
  }),
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
