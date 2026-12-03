export function analyzeHtmlSeo(html, targetUrl, latencyMs = 0, extras = {}) {
  const issues = [];
  const passed = [];
  let score = 100;

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, " ").trim() : "";
  if (!title) {
    score -= 20;
    issues.push("Missing <title> tag");
  } else if (title.length < 25 || title.length > 65) {
    score -= 8;
    issues.push(`Title length (${title.length} chars) outside optimal 25-65 char SEO window`);
  } else {
    passed.push(`Optimal title length (${title.length} chars)`);
  }

  const descMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
  const metaDescription = descMatch ? descMatch[1].trim() : "";
  if (!metaDescription) {
    score -= 18;
    issues.push("Missing <meta name='description'>");
  } else if (metaDescription.length < 70 || metaDescription.length > 165) {
    score -= 6;
    issues.push(`Meta description length (${metaDescription.length} chars) outside 70-165 char target`);
  } else {
    passed.push(`Optimal meta description (${metaDescription.length} chars)`);
  }

  const h1Matches = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || [];
  if (h1Matches.length === 0) {
    score -= 15;
    issues.push("Missing primary <h1> heading");
  } else if (h1Matches.length > 1) {
    score -= 6;
    issues.push(`Multiple <h1> headings detected (${h1Matches.length}); keep exactly 1 primary H1`);
  } else {
    passed.push("Single semantic <h1> heading present");
  }

  const hasCanonical = /<link[^>]+rel=["']canonical["']/i.test(html);
  if (!hasCanonical) {
    score -= 10;
    issues.push("Missing canonical link tag (<link rel='canonical'>)");
  } else {
    passed.push("Canonical URL tag configured");
  }

  const hasOg = /<meta[^>]+property=["']og:title["']/i.test(html) && /<meta[^>]+property=["']og:image["']/i.test(html);
  if (!hasOg) {
    score -= 10;
    issues.push("Incomplete OpenGraph tags (og:title / og:image) for social ad previews");
  } else {
    passed.push("OpenGraph social preview tags ready");
  }

  const hasJsonLd = /<script[^>]+type=["']application\/ld\+json["']/i.test(html);
  if (!hasJsonLd) {
    score -= 10;
    issues.push("Missing JSON-LD structured schema (application/ld+json) for rich snippets & AI search");
  } else {
    passed.push("JSON-LD structured data detected");
  }

  const isHttps = String(targetUrl).startsWith("https://");
  if (!isHttps) {
    score -= 15;
    issues.push("Target URL is not using HTTPS");
  } else {
    passed.push("HTTPS enforced");
  }

  if (extras.hasRobotsTxt === false) {
    score -= 5;
    issues.push("robots.txt unreachable or missing");
  } else if (extras.hasRobotsTxt === true) {
    passed.push("robots.txt reachable");
  }

  if (extras.hasSitemapXml === false) {
    score -= 7;
    issues.push("sitemap.xml unreachable or missing");
  } else if (extras.hasSitemapXml === true) {
    passed.push("sitemap.xml reachable");
  }

  return {
    targetUrl,
    seoScore: Math.max(0, score),
    latencyMs,
    title,
    metaDescription,
    h1Count: h1Matches.length,
    hasCanonical,
    hasOpenGraph: hasOg,
    hasJsonLd,
    hasRobotsTxt: extras.hasRobotsTxt ?? null,
    hasSitemapXml: extras.hasSitemapXml ?? null,
    issues,
    passed,
  };
}

export async function runLiveSeoCycle(config, store, options = {}) {
  const targetUrl = options.targetUrl || config.targetDomain;
  const keyword = options.keyword || config.primaryKeywords[0] || "digital marketing indonesia";

  let audit;
  const t0 = Date.now();
  try {
    const origin = new URL(targetUrl).origin;
    const [pageRes, robotsRes, sitemapRes] = await Promise.allSettled([
      fetch(targetUrl, {
        headers: { "User-Agent": "CloudSEOAutopilot/1.0" },
        signal: AbortSignal.timeout(12000),
      }),
      fetch(`${origin}/robots.txt`, { signal: AbortSignal.timeout(6000) }),
      fetch(`${origin}/sitemap.xml`, { signal: AbortSignal.timeout(6000) }),
    ]);

    const latencyMs = Date.now() - t0;
    if (pageRes.status === "fulfilled" && pageRes.value.ok) {
      const html = await pageRes.value.text();
      audit = analyzeHtmlSeo(html, targetUrl, latencyMs, {
        hasRobotsTxt: robotsRes.status === "fulfilled" ? robotsRes.value.ok : false,
        hasSitemapXml: sitemapRes.status === "fulfilled" ? sitemapRes.value.ok : false,
      });
    } else {
      const reason =
        pageRes.status === "fulfilled" ? `HTTP ${pageRes.value.status}` : pageRes.reason?.message || "Unreachable";
      audit = {
        targetUrl,
        seoScore: 0,
        latencyMs,
        issues: [`Target URL fetch failed: ${reason}`],
        passed: [],
      };
    }
  } catch (err) {
    audit = {
      targetUrl,
      seoScore: 0,
      latencyMs: Date.now() - t0,
      issues: [`Audit error: ${err.message}`],
      passed: [],
    };
  }

  // Query live Railway OpenSERP v2.1 cluster service (organic + competitor ads + related keywords)
  let serpData = { engine: "openserp", keyword, rankPosition: null, competitorAds: [], topResults: [] };
  try {
    const serpEndpoint = `${config.openserpUrl}/duckduckgo/search?text=${encodeURIComponent(keyword)}&limit=10`;
    const sRes = await fetch(serpEndpoint, { signal: AbortSignal.timeout(15000) });
    if (sRes.ok) {
      const raw = await sRes.json();
      const allItems = Array.isArray(raw?.results) ? raw.results : Array.isArray(raw) ? raw : [];
      const organicItems = allItems.filter((r) => r.type !== "ad");
      const adItems = allItems.filter((r) => r.type === "ad");
      const host = new URL(targetUrl).hostname.replace(/^www\./, "");
      const idx = organicItems.findIndex((item) => String(item.url || "").includes(host));
      serpData = {
        engine: "openserp_v2.1",
        keyword,
        rankPosition: idx >= 0 ? idx + 1 : null,
        competitorAds: adItems.slice(0, 3).map((ad) => ({
          title: ad.title || "",
          snippet: ad.snippet || "",
          domain: ad.domain || "",
        })),
        topResults: organicItems.slice(0, 5).map((item, i) => ({
          rank: item.rank || i + 1,
          title: item.title || "",
          url: item.url || "",
          snippet: item.snippet || "",
        })),
      };
    } else {
      serpData.note = `OpenSERP responded HTTP ${sRes.status}`;
    }
  } catch (err) {
    serpData.note = `OpenSERP query skipped: ${err.message}`;
  }

  // Trigger SerpBear refresh if API key is configured
  let serpbearSync = { triggered: false };
  if (config.serpbearApiKey) {
    try {
      const sbRes = await fetch(`${config.serpbearUrl}/api/domains`, {
        headers: { Authorization: `Bearer ${config.serpbearApiKey}` },
        signal: AbortSignal.timeout(8000),
      });
      serpbearSync = { triggered: true, ok: sbRes.ok, status: sbRes.status };
    } catch (err) {
      serpbearSync = { triggered: true, ok: false, error: err.message };
    }
  }

  // Forward event to Railway n8n SEO webhook if active
  let n8nWebhook = { dispatched: false };
  try {
    const whRes = await fetch(`${config.n8nInternalUrl}/webhook/seo-autopilot`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUrl, keyword, audit, serpData }),
      signal: AbortSignal.timeout(6000),
    });
    n8nWebhook = { dispatched: true, ok: whRes.ok, status: whRes.status };
  } catch (err) {
    n8nWebhook = { dispatched: false, note: err.message };
  }

  const payload = {
    audit,
    serpData,
    serpbearSync,
    n8nWebhook,
    recommendations: buildSeoAdsAlignment(audit, serpData),
  };

  const saved = await store.recordSeoBrief({
    domain: targetUrl,
    keyword,
    seoScore: audit.seoScore,
    payload,
  });

  return { ok: true, id: saved.id, createdAt: saved.created_at, ...payload };
}

function buildSeoAdsAlignment(audit, serpData) {
  const actions = [];
  if (audit.issues?.length) {
    actions.push(...audit.issues.slice(0, 4).map((issue) => `Fix On-Page SEO: ${issue}`));
  }
  if (!serpData.rankPosition) {
    actions.push(
      `Keyword "${serpData.keyword}" belum masuk Top 10 organik — jalankan Search/Social Retargeting Ads sembari bangun artikel pilar terstruktur.`
    );
  } else if (serpData.rankPosition <= 3) {
    actions.push(
      `Keyword "${serpData.keyword}" sudah Rank #${serpData.rankPosition} organik — kurangi bid CPC exact-match 20% dan alihkan budget iklan ke keyword kompetitor.`
    );
  } else {
    actions.push(
      `Keyword "${serpData.keyword}" di Rank #${serpData.rankPosition} — perkuat internal anchor + uji headline iklan ber-CTR tinggi ke meta title.`
    );
  }
  return actions;
}
