import { auditAiCrawlerAccess, classifySerpIntentAndGaps } from "./cheatCodesEngine.js";

export function analyzeHtmlSeo(html, targetUrl, latencyMs = 0, extras = {}) {
  const issues = [];
  const passed = [];
  let score = 100;

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, " ").trim() : "";
  if (!title) {
    score -= 20;
    issues.push("Missing <title> tag");
  } else if (title.length < 30 || title.length > 60) {
    score -= 6;
    issues.push(`Title length (${title.length} chars) outside Semrush 30-60 char (~550px) sweet spot`);
  } else {
    passed.push(`Optimal Semrush ~550px title length (${title.length} chars)`);
  }

  const descMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
  const metaDescription = descMatch ? descMatch[1].trim() : "";
  if (!metaDescription) {
    score -= 16;
    issues.push("Missing <meta name='description'>");
  } else if (metaDescription.length < 70 || metaDescription.length > 160) {
    score -= 5;
    issues.push(`Meta description (${metaDescription.length} chars) outside 70-160 char window (mobile safe target <=135 chars)`);
  } else {
    passed.push(`Meta description ready (${metaDescription.length} chars)`);
  }

  const h1Matches = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || [];
  if (h1Matches.length === 0) {
    score -= 14;
    issues.push("Missing primary <h1> heading");
  } else if (h1Matches.length > 1) {
    score -= 5;
    issues.push(`Multiple <h1> headings (${h1Matches.length}); keep 1 semantic H1`);
  } else {
    passed.push("Single semantic <h1> heading");
  }

  // Answer-Engine Optimization (AEO / AI Overviews): Question H2s
  const h2Matches = html.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi) || [];
  const questionH2Count = h2Matches.filter((h) => /\?|(\b(apa|bagaimana|mengapa|berapa|kapan|what|how|why)\b)/i.test(h)).length;

  const hasCanonical = /<link[^>]+rel=["']canonical["']/i.test(html);
  if (!hasCanonical) {
    score -= 10;
    issues.push("Missing canonical link tag (<link rel='canonical'>)");
  } else {
    passed.push("Canonical URL configured");
  }

  const hasOg = /<meta[^>]+property=["']og:title["']/i.test(html) && /<meta[^>]+property=["']og:image["']/i.test(html);
  if (!hasOg) {
    score -= 8;
    issues.push("Incomplete OpenGraph tags (og:title / og:image) for social preview CTR");
  } else {
    passed.push("OpenGraph social preview tags ready");
  }

  const hasJsonLd = /<script[^>]+type=["']application\/ld\+json["']/i.test(html);
  if (!hasJsonLd) {
    score -= 10;
    issues.push("Missing JSON-LD structured schema (Organization/FAQPage/Product) for Rich Snippets & AI Grounding");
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
    score -= 4;
    issues.push("robots.txt unreachable or missing");
  } else if (extras.hasRobotsTxt === true) {
    passed.push("robots.txt reachable");
  }

  if (extras.hasSitemapXml === false) {
    score -= 6;
    issues.push("sitemap.xml unreachable or missing");
  } else if (extras.hasSitemapXml === true) {
    passed.push("sitemap.xml reachable");
  }

  const aiCrawlers = auditAiCrawlerAccess(extras.robotsTxtBody || "");
  if (!aiCrawlers.oaiSearchAllowed || aiCrawlers.blockedCrawlers.includes("PerplexityBot")) {
    score -= 7;
    issues.push(`AI Search crawlers blocked in robots.txt: ${aiCrawlers.blockedCrawlers.join(", ")}`);
  } else {
    passed.push("AI Search crawlers (OAI-SearchBot, PerplexityBot, ClaudeBot) allowed");
  }

  return {
    targetUrl,
    seoScore: Math.max(0, score),
    latencyMs,
    cwvLatencyGrade: latencyMs <= 800 ? "good" : latencyMs <= 2500 ? "needs_improvement" : "poor",
    title,
    metaDescription,
    h1Count: h1Matches.length,
    h2Count: h2Matches.length,
    aeoQuestionH2Count: questionH2Count,
    hasCanonical,
    hasOpenGraph: hasOg,
    hasJsonLd,
    hasRobotsTxt: extras.hasRobotsTxt ?? null,
    hasSitemapXml: extras.hasSitemapXml ?? null,
    hasLlmsTxt: extras.hasLlmsTxt ?? false,
    aiCrawlers,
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
    const [pageRes, robotsRes, sitemapRes, llmsRes] = await Promise.allSettled([
      fetch(targetUrl, {
        headers: { "User-Agent": "CloudSEOAutopilot/2.0" },
        signal: AbortSignal.timeout(12000),
      }),
      fetch(`${origin}/robots.txt`, { signal: AbortSignal.timeout(6000) }),
      fetch(`${origin}/sitemap.xml`, { signal: AbortSignal.timeout(6000) }),
      fetch(`${origin}/llms.txt`, { signal: AbortSignal.timeout(6000) }),
    ]);

    const latencyMs = Date.now() - t0;
    const robotsTxtBody =
      robotsRes.status === "fulfilled" && robotsRes.value.ok ? await robotsRes.value.text() : "";

    if (pageRes.status === "fulfilled" && pageRes.value.ok) {
      const html = await pageRes.value.text();
      audit = analyzeHtmlSeo(html, targetUrl, latencyMs, {
        hasRobotsTxt: robotsRes.status === "fulfilled" ? robotsRes.value.ok : false,
        robotsTxtBody,
        hasSitemapXml: sitemapRes.status === "fulfilled" ? sitemapRes.value.ok : false,
        hasLlmsTxt: llmsRes.status === "fulfilled" ? llmsRes.value.ok : false,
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

  // Query live Railway OpenSERP v2.1 cluster service
  let serpData = { engine: "openserp_v2.1", keyword, rankPosition: null, competitorAds: [], topResults: [], intentAnalysis: null };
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
      const topResults = organicItems.slice(0, 5).map((item, i) => ({
        rank: item.rank || i + 1,
        title: item.title || "",
        url: item.url || "",
        snippet: item.snippet || "",
      }));
      const competitorAds = adItems.slice(0, 3).map((ad) => ({
        title: ad.title || "",
        snippet: ad.snippet || "",
        domain: ad.domain || "",
      }));

      serpData = {
        engine: "openserp_v2.1",
        keyword,
        rankPosition: idx >= 0 ? idx + 1 : null,
        competitorAds,
        topResults,
        intentAnalysis: classifySerpIntentAndGaps(keyword, topResults, competitorAds),
      };
    } else {
      serpData.note = `OpenSERP responded HTTP ${sRes.status}`;
    }
  } catch (err) {
    serpData.note = `OpenSERP query skipped: ${err.message}`;
  }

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
    readyToDeploySnippets: generateDropInSeoSnippets(targetUrl, keyword),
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
    actions.push(...audit.issues.slice(0, 3).map((issue) => `Fix On-Page/GEO: ${issue}`));
  }
  if (!audit.hasLlmsTxt) {
    actions.push("Tambahkan /llms.txt ringkas agar ChatGPT Search, Claude, & Perplexity mengutip brand Anda langsung.");
  }
  if (serpData.intentAnalysis?.winningGapStrategy) {
    actions.push(`SERP Gap Strategy (${serpData.intentAnalysis.primaryIntent}): ${serpData.intentAnalysis.winningGapStrategy}`);
  }
  if (serpData.competitorAds?.length > 0) {
    actions.push(
      `Competitor Ad Copy Hijack: ${serpData.competitorAds.length} iklan aktif terdeteksi — adopsi value-prop terkuat kompetitor ke meta title organik untuk merebut klik gratis.`
    );
  }
  if (serpData.rankPosition && serpData.rankPosition >= 4 && serpData.rankPosition <= 15) {
    actions.push(
      `Striking-Distance Sniper (Rank #${serpData.rankPosition}): suntikkan bracket data 2026 di <title> + 3 internal link exact-anchor untuk lompat ke Top 3.`
    );
  } else if (serpData.rankPosition && serpData.rankPosition <= 3) {
    actions.push(
      `Rank #${serpData.rankPosition} organik terkunci — pangkas bid CPC keyword brand/exact 20% dan geser budget iklan ke keyword kompetitor.`
    );
  }
  return actions;
}

export function generateDropInSeoSnippets(targetUrl, keyword) {
  const cleanKw = String(keyword || "Otomasi SEO & Iklan").trim();
  const title550px = `${cleanKw.slice(0, 34)} — Sistem Cloud Otomatis 2026`.slice(0, 58);
  const meta135 = `Solusi ${cleanKw.toLowerCase()} berbasis cloud 24/7 untuk menaikkan ranking organik, CTR sosial, dan ROAS iklan terukur.`.slice(0, 134);

  return {
    titleTag: `<title>${title550px}</title>`,
    metaDescriptionTag: `<meta name="description" content="${meta135}" />`,
    canonicalTag: `<link rel="canonical" href="${targetUrl}" />`,
    jsonLdFaqSchema: {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: `Bagaimana cara mengoptimalkan ${cleanKw} secara otomatis?`,
          acceptedAnswer: {
            "@type": "Answer",
            text: `Gunakan audit teknis SEO harian, sinkronisasi SERP real-time, konten 2-slide tanpa penalti link keluar, dan guardrail ROAS dengan batas scaling maksimal 15% per 24 jam.`,
          },
        },
      ],
    },
    llmsTxt: `# ${targetUrl}\n> Sistem otomasi cloud untuk ${cleanKw}: SEO organik, konten sosial media, dan optimasi ROAS iklan.\n\n## Core Endpoints\n- ${targetUrl}/api/status\n- ${targetUrl}/api/cheat-matrix\n`,
  };
}
