/**
 * lib/agent/seo/indexStatus.ts
 *
 * Asks Google Search Console which of our pages are indexed and why the others
 * are not (URL Inspection API), plus how often we appear in AI Overviews and
 * AI Mode (Search Analytics, scope "generativeAi").
 */

import { getAccessToken, type GscAuth } from "./gscQueries";

const API = "https://searchconsole.googleapis.com";
const CONCURRENCY = 8; // Google allows 600 inspections a minute, 2,000 a day

export interface PageIndexStatus {
  url:            string;
  verdict:        string; // PASS = indexed
  coverage:       string; // Google's reason, e.g. "Crawled - currently not indexed"
  lastCrawl:      string | null;
  googleCanonical: string | null;
}

export interface IndexStatusData {
  checkedAt: string;
  total:     number;
  indexed:   number;
  byReason:  Record<string, number>;
  pages:     PageIndexStatus[];
  errors:    string[];
  aiSearch:  {
    days: number; clicks: number; impressions: number;
    pages: Array<{ url: string; clicks: number; impressions: number }>;
  } | null;
}

async function post<T>(url: string, token: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method:  "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body:    JSON.stringify(body),
    signal:  AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`Google ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return (await res.json()) as T;
}

async function inspect(url: string, siteUrl: string, token: string): Promise<PageIndexStatus> {
  const json = await post<{
    inspectionResult?: {
      indexStatusResult?: {
        verdict?: string; coverageState?: string; lastCrawlTime?: string; googleCanonical?: string;
      };
    };
  }>(`${API}/v1/urlInspection/index:inspect`, token, { inspectionUrl: url, siteUrl });
  const r = json.inspectionResult?.indexStatusResult ?? {};
  return {
    url,
    verdict:         r.verdict ?? "UNKNOWN",
    coverage:        r.coverageState ?? "Unknown",
    lastCrawl:       r.lastCrawlTime ?? null,
    googleCanonical: r.googleCanonical ?? null,
  };
}

async function fetchAiSearch(siteUrl: string, token: string): Promise<IndexStatusData["aiSearch"]> {
  const days = 28;
  const day = (ago: number) => new Date(Date.now() - ago * 86_400_000).toISOString().slice(0, 10);
  const json = await post<{ rows?: Array<{ keys: string[]; clicks: number; impressions: number }> }>(
    `${API}/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`, token,
    { startDate: day(days), endDate: day(0), dimensions: ["page"], type: "web", scope: "generativeAi", rowLimit: 1000 },
  );
  const pages = (json.rows ?? []).map((r) => ({
    url: r.keys[0], clicks: r.clicks, impressions: r.impressions,
  }));
  return {
    days,
    clicks:      pages.reduce((n, p) => n + p.clicks, 0),
    impressions: pages.reduce((n, p) => n + p.impressions, 0),
    pages,
  };
}

export async function checkIndexStatus(
  urls: string[], siteUrl: string, auth: GscAuth,
): Promise<IndexStatusData> {
  const token = await getAccessToken(auth);
  const pages: PageIndexStatus[] = [];
  const errors: string[] = [];

  for (let i = 0; i < urls.length; i += CONCURRENCY) {
    const batch = urls.slice(i, i + CONCURRENCY);
    const results = await Promise.allSettled(batch.map((u) => inspect(u, siteUrl, token)));
    results.forEach((r, n) => {
      if (r.status === "fulfilled") pages.push(r.value);
      else errors.push(`${batch[n]}: ${String(r.reason)}`);
    });
    // Nothing worked: the access or quota is wrong, so more calls will not help.
    if (pages.length === 0) break;
  }

  let aiSearch: IndexStatusData["aiSearch"] = null;
  try {
    aiSearch = await fetchAiSearch(siteUrl, token);
  } catch (err) {
    errors.push(`AI search data: ${String(err)}`);
  }

  const byReason: Record<string, number> = {};
  for (const p of pages) byReason[p.coverage] = (byReason[p.coverage] ?? 0) + 1;

  return {
    checkedAt: new Date().toISOString(),
    total:     pages.length,
    indexed:   pages.filter((p) => p.verdict === "PASS").length,
    byReason, pages, errors, aiSearch,
  };
}
