import type { NextConfig } from "next";
import merged from "./data/merged.json";

// Posts merged into a stronger page: { page that stays: [old slugs] }
const mergedRedirects = Object.entries(merged).flatMap(([page, slugs]) =>
  slugs.map((slug) => ({
    source:      `/blog/${slug}`,
    destination: page.startsWith("/") ? page : `/blog/${page}`,
    permanent:   true,
  })),
);

const nextConfig: NextConfig = {
  /**
   * Permanent 301 redirect: www.phelixerp.online → phelixerp.online
   *
   * Why this is needed:
   *   Vercel does NOT automatically redirect www to non-www. Without this,
   *   any external link to www.phelixerp.online creates a second GSC property
   *   that leaks impressions and dilutes PageRank. Google sees two sites.
   *
   * Effect:
   *   - All www traffic (including bot crawls) permanently redirected
   *   - GSC www errors resolve within 2–4 weeks as Google recrawls
   *   - PageRank consolidates to the canonical non-www domain
   */
  async redirects() {
    return [
      ...mergedRedirects,
      { source: "/pricing", destination: "/#pricing", permanent: true },
      {
        source:      "/services/restaurant-billing-software-pakistan",
        destination: "/services/pos-system-for-restaurant-pakistan",
        permanent:   true,
      },
      {
        source:      "/:path*",
        has:         [{ type: "host", value: "www.phelixerp.online" }],
        destination: "https://phelixerp.online/:path*",
        permanent:   true,   // 301 — tells Google this is canonical forever
      },
    ];
  },
};

export default nextConfig;
