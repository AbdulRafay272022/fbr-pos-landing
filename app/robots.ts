/**
 * app/robots.ts
 *
 * Generates robots.txt dynamically.
 * Blocks API routes, admin routes, and internal data endpoints.
 * Every crawler is welcome elsewhere, AI ones included (ChatGPT, Claude, Perplexity).
 * Points crawlers to the sitemap.
 */

import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.SITE_BASE_URL ?? "https://phelixerp.online").replace(/\/$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/admin/",
          "/_next/",
        ],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host:    base,
  };
}
