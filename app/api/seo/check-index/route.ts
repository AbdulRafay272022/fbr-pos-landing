/**
 * GET /api/seo/check-index
 *
 * Weekly cron: inspects every sitemap URL in Google Search Console and saves
 * the result to data/index-status.json. Read-only towards Google.
 */

import { NextRequest, NextResponse } from "next/server";
import { checkIndexStatus } from "@/lib/agent/seo/indexStatus";
import { getSiteConfig, getGitHubConfig } from "@/lib/agent/siteConfig";
import { atomicCommit } from "@/lib/githubApi";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return NextResponse.json({ error: "CRON_SECRET not set" }, { status: 503 });
  if (req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const gh = getGitHubConfig();
  const siteUrl = process.env.GSC_SITE_URL;
  if (!gh || !siteUrl) {
    return NextResponse.json({ success: false, reason: "GitHub or GSC env vars not set" }, { status: 500 });
  }

  try {
    const base = getSiteConfig().baseUrl.replace(/\/$/, "");
    const sitemap = await fetch(`${base}/sitemap.xml`, { cache: "no-store" });
    if (!sitemap.ok) throw new Error(`Sitemap returned ${sitemap.status}`);
    const urls = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

    const data = await checkIndexStatus(urls, siteUrl, {
      clientId:     process.env.GSC_CLIENT_ID,
      clientSecret: process.env.GSC_CLIENT_SECRET,
      refreshToken: process.env.GSC_REFRESH_TOKEN,
      clientEmail:  process.env.GSC_CLIENT_EMAIL,
      privateKey:   process.env.GSC_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    });

    await atomicCommit(
      [{ path: "data/index-status.json", content: JSON.stringify(data, null, 2) }],
      `chore: index check (${data.indexed}/${data.total} indexed)`,
      gh.token, gh.owner, gh.repo, gh.branch,
    );
    const { pages: _pages, ...summary } = data;
    return NextResponse.json({ success: data.total > 0, ...summary });
  } catch (err) {
    return NextResponse.json({ success: false, reason: String(err) }, { status: 500 });
  }
}
