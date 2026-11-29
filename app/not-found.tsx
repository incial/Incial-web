import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page does not exist. Head back to the Incial home page.",
  // the site-wide "index, follow" must not reach this page: it agrees with the noindex Next.js adds
  robots: { index: false, follow: true },
  alternates: { canonical: null },
};

export default function NotFound() {
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-8xl font-bold mb-4">404</h1>
        <p className="text-2xl text-gray-400 mb-8">Page not found</p>
        <Link
          href="/"
          className="inline-block px-8 py-3 bg-white text-black rounded-full hover:bg-gray-200 transition"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
