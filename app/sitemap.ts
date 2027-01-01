/**
 * app/sitemap.ts
 *
 * Dynamically generated XML sitemap using Next.js 14 App Router.
 * Reads data/index.json from GitHub (not getAllBlogs which reads disk)
 * so it always reflects the latest published content.
 *
 * Revalidates every hour via ISR.
 *
 * Priority heuristics:
 *   Homepage         1.0
 *   /blog (index)    0.9
 *   /fbr-checker     0.85
 *   Updated ≤7d      0.8
 *   Updated ≤30d     0.7
 *   Older            0.6
 *
 * changeFrequency:
 *   Updated ≤7d  → "daily"
 *   Updated ≤30d → "weekly"
 *   Older        → "monthly"
 */

import type { MetadataRoute } from "next";
import { readJsonFromGitHub } from "@/lib/githubApi";
import { SERVICES } from "@/lib/services";

export const revalidate = 3600; // regenerate hourly

// ─── Types ────────────────────────────────────────────────────────────────────

type BlogIndexEntry = {
  slug:         string;
  publishedAt:  string;
  lastUpdated?: string;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function daysSince(iso: string | undefined): number {
  if (!iso) return Infinity;
  return (Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60 * 24);
}

function blogChangeFreq(blog: BlogIndexEntry): "daily" | "weekly" | "monthly" {
  const age = daysSince(blog.lastUpdated ?? blog.publishedAt);
  if (age <= 7)  return "daily";
  if (age <= 30) return "weekly";
  return "monthly";
}

function blogPriority(blog: BlogIndexEntry): number {
  const age = daysSince(blog.lastUpdated ?? blog.publishedAt);
  if (age <= 7)  return 0.8;
  if (age <= 30) return 0.7;
  return 0.6;
}

// ─── Sitemap generator ────────────────────────────────────────────────────────

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.SITE_BASE_URL ?? "https://phelixerp.online").replace(/\/$/, "");

  const staticPages: MetadataRoute.Sitemap = [
    {
      url:             base,
      lastModified:    new Date(),
      changeFrequency: "weekly",
      priority:        1.0,
    },
    {
      url:             `${base}/blog`,
      lastModified:    new Date(),
      changeFrequency: "daily",
      priority:        0.9,
    },
    {
      url:             `${base}/fbr-checker`,
      lastModified:    new Date(),
      changeFrequency: "monthly",
      priority:        0.85,
    },
    {
      url:             `${base}/contact`,
      lastModified:    new Date(),
      changeFrequency: "monthly",
      priority:        0.5,
    },
    {
      url:             `${base}/about`,
      lastModified:    new Date(),
      changeFrequency: "monthly",
      priority:        0.7,
    },
    {
      url:             `${base}/case-studies`,
      lastModified:    new Date(),
      changeFrequency: "weekly",
      priority:        0.85,
    },
    {
      url:             `${base}/case-studies/lahore-pharmacy-fbr-compliance`,
      lastModified:    new Date(),
      changeFrequency: "monthly",
      priority:        0.7,
    },
    {
      url:             `${base}/case-studies/karachi-retail-multi-branch`,
      lastModified:    new Date(),
      changeFrequency: "monthly",
      priority:        0.7,
    },
    {
      url:             `${base}/case-studies/islamabad-restaurant-pos`,
      lastModified:    new Date(),
      changeFrequency: "monthly",
      priority:        0.7,
    },
    {
      url:             `${base}/authors/phelix-erp-team`,
      lastModified:    new Date(),
      changeFrequency: "monthly",
      priority:        0.6,
    },
  ];

  // Only pages that really exist: app/services/[slug] serves exactly this list.
  staticPages.push(...SERVICES.map((s) => ({
    url:             `${base}/services/${s.slug}`,
    lastModified:    new Date(s.updated),
    changeFrequency: "monthly" as const,
    priority:        0.9,
  })));

  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.GITHUB_OWNER;
  const repo  = process.env.GITHUB_REPO;

  if (!token || !owner || !repo) return staticPages;

  let blogs: BlogIndexEntry[] = [];
  try {
    blogs = (await readJsonFromGitHub<BlogIndexEntry[]>("data/index.json", token, owner, repo)) ?? [];
  } catch {
    // Keep the static pages if GitHub is unreachable.
  }

  // Blog pages
  const blogPages: MetadataRoute.Sitemap = blogs.map((blog) => ({
    url:             `${base}/blog/${blog.slug}`,
    lastModified:    new Date(blog.lastUpdated ?? blog.publishedAt),
    changeFrequency: blogChangeFreq(blog),
    priority:        blogPriority(blog),
  }));

  return [...staticPages, ...blogPages];
}
