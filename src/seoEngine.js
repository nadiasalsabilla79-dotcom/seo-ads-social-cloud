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
    html.match(/<meta[^>]+name=["']description["'][\s\S]*?content=["']([^"']*)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']*)["'][\s\S]*?name=["']description["']/i);
  const metaDescription = descMatch ? descMatch[1].replace(/\s+/g, " ").trim() : "";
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
    issues.push("Missing primary <h1> in raw HTML (invisible to non-JS AI crawlers)");
  } else if (h1Matches.length > 1) {
    score -= 5;
    issues.push(`Multiple <h1> headings (${h1Matches.length}); keep 1 semantic H1`);
  } else {
    passed.push("Single semantic <h1> heading in raw HTML");
  }

  const h2Matches = html.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi) || [];
  const questionH2Count = h2Matches.filter((h) => /\?|(\b(apa|bagaimana|mengapa|berapa|kapan|syarat|cara|what|how|why)\b)/i.test(h)).length;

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
    spaRenderingParity: extras.spaRenderingParity ?? null,
    aiCrawlers,
    issues,
    passed,
  };
}

export async function runLiveSeoCycle(config, store, options = {}) {
  const targetUrl = options.targetUrl || config.targetDomain;
  const matchedBrand = config.brands?.find((b) => targetUrl.includes(b.domain));
  const keyword = options.keyword || matchedBrand?.keywords?.[0] || config.primaryKeywords[0] || "digital marketing indonesia";

  let audit;
  const t0 = Date.now();
  try {
    const origin = new URL(targetUrl).origin;
    const [pageRes, robotsRes, sitemapRes, llmsRes] = await Promise.allSettled([
      fetch(targetUrl, {
        headers: { "User-Agent": "CloudSEOAutopilot/3.0" },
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
      const rawHtml = await pageRes.value.text();
      const rawH1Count = (rawHtml.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || []).length;

      // Semrush Module 4: Headless Chromium SPA Rendering Parity Check via Railway Browserless v2
      let spaRenderingParity = {
        checkedWithBrowserless: false,
        rawHtmlBytes: rawHtml.length,
        rawH1Count,
      };
      if ((rawH1Count === 0 || rawHtml.length < 3000) && config.browserlessUrl && config.browserlessToken) {
        try {
          const blRes = await fetch(
            `${config.browserlessUrl}/content?token=${encodeURIComponent(config.browserlessToken)}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ url: targetUrl, gotoOptions: { waitUntil: "networkidle2", timeout: 12000 } }),
              signal: AbortSignal.timeout(15000),
            }
          );
          if (blRes.ok) {
            const renderedDom = await blRes.text();
            const renderedH1s = (renderedDom.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi) || []).map((h) =>
              h.replace(/<[^>]+>/g, "").trim()
            );
            const renderedH2Count = (renderedDom.match(/<h2\b[^>]*>[\s\S]*?<\/h2>/gi) || []).length;
            spaRenderingParity = {
              checkedWithBrowserless: true,
              isClientRenderedSpa: rawH1Count === 0 && renderedH1s.length > 0,
              rawHtmlBytes: rawHtml.length,
              renderedDomBytes: renderedDom.length,
              rawH1Count,
              renderedH1Count: renderedH1s.length,
              renderedH1Sample: renderedH1s.slice(0, 2),
              renderedH2Count,
              aiCrawlerBlindspot:
                rawH1Count === 0 && renderedH1s.length > 0
                  ? "Konten utama hanya muncul setelah eksekusi JS (SPA) — GPTBot/ClaudeBot/PerplexityBot tidak mengeksekusi JS; tambahkan SSR/prerender."
                  : null,
            };
          }
        } catch (err) {
          spaRenderingParity.note = `Browserless check skipped: ${err.message}`;
        }
      }

      audit = analyzeHtmlSeo(rawHtml, targetUrl, latencyMs, {
        hasRobotsTxt: robotsRes.status === "fulfilled" ? robotsRes.value.ok : false,
        robotsTxtBody,
        hasSitemapXml: sitemapRes.status === "fulfilled" ? sitemapRes.value.ok : false,
        hasLlmsTxt: llmsRes.status === "fulfilled" ? llmsRes.value.ok : false,
        spaRenderingParity,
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

  // Dual-SERP Mesh: OpenSERP v2.1 (Ads + Organic) + SearXNG 70-Engine Aggregator
  let serpData = {
    engine: "dual_openserp_searxng",
    keyword,
    rankPosition: null,
    competitorAds: [],
    topResults: [],
    intentAnalysis: null,
  };
  try {
    const [openRes, searxRes] = await Promise.allSettled([
      fetch(`${config.openserpUrl}/duckduckgo/search?text=${encodeURIComponent(keyword)}&limit=10`, {
        signal: AbortSignal.timeout(12000),
      }),
      config.searxngUrl
        ? fetch(`${config.searxngUrl}/search?q=${encodeURIComponent(keyword)}&format=json&language=id-ID`, {
            signal: AbortSignal.timeout(8000),
          })
        : Promise.reject(new Error("no_searxng")),
    ]);

    const mergedOrganic = [];
    const seenUrls = new Set();
    let adItems = [];

    if (openRes.status === "fulfilled" && openRes.value.ok) {
      const raw = await openRes.value.json();
      const allItems = Array.isArray(raw?.results) ? raw.results : [];
      adItems = allItems.filter((r) => r.type === "ad");
      for (const r of allItems.filter((x) => x.type !== "ad")) {
        if (r.url && !seenUrls.has(r.url)) {
          seenUrls.add(r.url);
          mergedOrganic.push({ title: r.title || "", url: r.url, snippet: r.snippet || "", source: "openserp" });
        }
      }
    }

    if (searxRes.status === "fulfilled" && searxRes.value.ok) {
      const sRaw = await searxRes.value.json();
      for (const r of (sRaw?.results || []).slice(0, 10)) {
        if (r.url && !seenUrls.has(r.url)) {
          seenUrls.add(r.url);
          mergedOrganic.push({ title: r.title || "", url: r.url, snippet: r.content || "", source: "searxng" });
        }
      }
    }

    const host = new URL(targetUrl).hostname.replace(/^www\./, "");
    const idx = mergedOrganic.findIndex((item) => String(item.url || "").includes(host));
    const topResults = mergedOrganic.slice(0, 6).map((item, i) => ({ rank: i + 1, ...item }));
    const competitorAds = adItems.slice(0, 3).map((ad) => ({
      title: ad.title || "",
      snippet: ad.snippet || "",
      domain: ad.domain || "",
    }));

    serpData = {
      engine: "dual_openserp_searxng",
      keyword,
      rankPosition: idx >= 0 ? idx + 1 : null,
      competitorAds,
      topResults,
      intentAnalysis: classifySerpIntentAndGaps(keyword, topResults, competitorAds),
      topCompetitorCrawl4Ai: null,
    };

    // Crawl4AI #1 Competitor Markdown Structure Teardown
    const topComp = topResults.find((r) => !String(r.url || "").includes(host));
    if (topComp?.url && config.crawl4aiUrl) {
      try {
        const c4Headers = { "Content-Type": "application/json" };
        if (config.crawl4aiToken) {
          c4Headers.Authorization = `Bearer ${config.crawl4aiToken}`;
        }
        const c4Res = await fetch(`${config.crawl4aiUrl}/md`, {
          method: "POST",
          headers: c4Headers,
          body: JSON.stringify({ url: topComp.url, f: "fit" }),
          signal: AbortSignal.timeout(10000),
        });
        if (c4Res.ok) {
          const c4Body = await c4Res.json().catch(() => ({}));
          const md = String(c4Body.markdown || c4Body.result || "");
          const wordCount = md.trim() ? md.trim().split(/\s+/).length : 0;
          const compHeadings = (md.match(/^#{1,3}\s+.+$/gm) || []).slice(0, 6);
          serpData.topCompetitorCrawl4Ai = {
            competitorUrl: topComp.url,
            wordCount,
            headingsSample: compHeadings,
          };
        }
      } catch (err) {
        serpData.topCompetitorCrawl4Ai = { competitorUrl: topComp.url, note: err.message };
      }
    }
  } catch (err) {
    serpData.note = `Dual-SERP query warning: ${err.message}`;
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
    brand: matchedBrand?.name || targetUrl,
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
  if (audit.spaRenderingParity?.aiCrawlerBlindspot) {
    actions.push(`CRITICAL SPA PARITY: ${audit.spaRenderingParity.aiCrawlerBlindspot}`);
  }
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
      `Competitor Ad Copy Hijack: ${serpData.competitorAds.length} iklan aktif terdeteksi — adopsi value-prop terkuat kompetitor ke meta title organik.`
    );
  }
  return actions;
}

export function generateDropInSeoSnippets(targetUrl, keyword) {
  const cleanKw = String(keyword || "Otomasi SEO & Iklan").trim();
  const title550px = `${cleanKw.slice(0, 34)} — Resmi & Siap Pakai`.slice(0, 58);
  const meta135 = `Layanan ${cleanKw.toLowerCase()} cepat, resmi, dan otomatis 24/7 dengan proses instan dan dukungan penuh di Indonesia.`.slice(0, 134);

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
          name: `Bagaimana cara layanan ${cleanKw} bekerja?`,
          acceptedAnswer: {
            "@type": "Answer",
            text: `Pendaftaran dan pemrosesan ${cleanKw} dilakukan secara online otomatis 24/7 melalui ${targetUrl} dengan verifikasi cepat.`,
          },
        },
      ],
    },
    llmsTxt: `# ${targetUrl}\n> Portal resmi untuk ${cleanKw}.\n`,
  };
}
