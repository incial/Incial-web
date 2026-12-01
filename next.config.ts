import type { NextConfig } from "next";
import { OPTIMIZED_IMAGE_HOSTS } from "./lib/imageHosts";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  // SAMEORIGIN, not DENY: the admin panel shows the live site in a frame. Other sites still cannot frame it.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

// Static, rarely-changing public assets: let browsers and the CDN keep them.
const longCache = [
  { key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" },
];
const weekCache = [
  { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" },
];
const shortAssetCache = [
  { key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" },
];

const nextConfig: NextConfig = {
  allowedDevOrigins: ["*.devtunnels.ms"],
  compress: true,
  poweredByHeader: false,
  // Load the database driver from node_modules instead of bundling it: webpack's copy of `ws`
  // breaks its frame masking ("b.mask is not a function"), so every database call failed.
  serverExternalPackages: ["ws", "@neondatabase/serverless", "@prisma/adapter-neon"],
  reactStrictMode: true,
  images: {
    // Pictures are resized for each screen and served as WebP (AVIF costs far more CPU to encode
    // on a small host). Pictures from hosts outside OPTIMIZED_IMAGE_HOSTS are served as they are
    // (components/ui/SiteImage.tsx).
    formats: ["image/webp"],
    qualities: [60, 75],
    // each resized copy is kept for a day, so the server encodes a picture once, not per visit
    minimumCacheTTL: 86400,
    remotePatterns: OPTIMIZED_IMAGE_HOSTS.map((hostname) => ({ protocol: "https" as const, hostname })),
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion", "react-icons", "d3"],
  },
  async headers() {
    return [
      {
        // Apply security headers to all routes
        source: "/(.*)",
        headers: securityHeaders,
      },
      // Only the brand logo is long-cached: /images and /clients hold files that
      // can be replaced under the same name, so they use a 1-hour cache with SWR
      // instead of 30 days, avoiding repeat revalidations within a visit.
      { source: "/logo/:path*", headers: longCache },
      { source: "/data/:path*", headers: weekCache },
      { source: "/images/:path*", headers: shortAssetCache },
      { source: "/clients/:path*", headers: shortAssetCache },
      // the home page points agents at its plain-text summary and its Markdown version (RFC 8288).
      // No Vary here: it would replace the Vary Next sets for its RSC requests, so a cache could serve
      // the page's RSC data as HTML. The Markdown response (see rewrites) sends its own Vary: Accept.
      {
        source: "/",
        headers: [
          {
            key: "Link",
            value: '</llms.txt>; rel="describedby"; type="text/plain", </index.md>; rel="alternate"; type="text/markdown", </sitemap.xml>; rel="sitemap"; type="application/xml"',
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // One host for search engines: www.incial.in served the whole site as a duplicate.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.incial.in" }],
        destination: "https://incial.in/:path*",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return {
      // an agent asking for Markdown at the home page gets its Markdown version instead of HTML
      beforeFiles: [
        {
          source: "/",
          has: [{ type: "header", key: "accept", value: "(?:.*)text/markdown(?:.*)" }],
          destination: "/index.md",
        },
      ],
      // the DataLabs logo was saved in the home content as "Datalabs.png", but the file is
      // "datalabs.png" (the host's file system is case-sensitive)
      afterFiles: [{ source: "/clients/Datalabs.png", destination: "/clients/datalabs.png" }],
      fallback: [],
    };
  },
};

export default nextConfig;
