import express from "express";
import { loadConfig } from "./config.js";
import { CloudStore } from "./db.js";
import { runLiveSeoCycle } from "./seoEngine.js";
import { runPaidAdsOptimizationCycle } from "./adsEngine.js";
import { runSocialCadenceSlot, EIGHT_ROTATING_PILLARS } from "./socialEngine.js";
import {
  AI_SEARCH_CRAWLERS,
  VISUAL_ARCHETYPES_6,
  ANTI_SLOP_BANNED_PHRASES,
  scoreSocialPostVelocity,
  computeViralVelocityScore,
} from "./cheatCodesEngine.js";
import { listBundledWorkflows, bootstrapWorkflowsToN8n } from "./n8nBootstrap.js";
import { relayMetaConversionsApi } from "./capiEngine.js";
import { CloudAutopilotScheduler } from "./scheduler.js";
import { renderDashboardHtml } from "./dashboardHtml.js";

export async function createApp(customEnv = process.env) {
  const config = loadConfig(customEnv);
  const store = new CloudStore(config.databaseUrl);
  const dbState = await store.init();
  const scheduler = new CloudAutopilotScheduler(config, store);
  scheduler.start();

  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "1mb" }));

  const requireTokenIfConfigured = (req, res, next) => {
    if (!config.autopilotApiToken) return next();
    const header = req.headers.authorization || "";
    const token = header.replace(/^Bearer\s+/i, "").trim() || req.headers["x-api-token"];
    if (token !== config.autopilotApiToken) {
      return res.status(401).json({ ok: false, error: "unauthorized" });
    }
    return next();
  };

  app.get("/", (_req, res) => {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.send(renderDashboardHtml(config));
  });

  app.get("/healthz", (_req, res) => {
    res.json({
      ok: true,
      service: "seo-ads-social-cloud",
      version: "3.0.0",
      runtime: "railway-cloud",
      localDependencies: 0,
      llmStandard: config.claudeModel,
      database: dbState.mode,
      timezone: config.cronTimezone,
      brandsConfigured: config.brands.map((b) => b.domain),
      scheduledJobs: scheduler.jobs.length,
      timestamp: new Date().toISOString(),
    });
  });

  app.get("/robots.txt", (_req, res) => {
    res.type("text/plain").send(
      [
        "User-agent: *",
        "Allow: /",
        "User-agent: OAI-SearchBot",
        "Allow: /",
        "User-agent: GPTBot",
        "Allow: /",
        "User-agent: ClaudeBot",
        "Allow: /",
        "User-agent: PerplexityBot",
        "Allow: /",
        `Sitemap: ${config.selfPublicUrl}/sitemap.xml`,
      ].join("\n")
    );
  });

  app.get("/llms.txt", (_req, res) => {
    res.type("text/plain").send(
      `# Cloud SEO, Social Media & Paid Ads Autopilot\n` +
        `> 100% Railway Cloud automation engine managing muse.deepocean.studio and daftarmitra.co.\n\n` +
        `- Health: ${config.selfPublicUrl}/healthz\n` +
        `- Brands: ${config.brands.map((b) => b.url).join(", ")}\n` +
        `- Algorithm Cheat Matrix: ${config.selfPublicUrl}/api/cheat-matrix\n`
    );
  });

  app.get("/sitemap.xml", (_req, res) => {
    const now = new Date().toISOString();
    res.type("application/xml").send(
      `<?xml version="1.0" encoding="UTF-8"?>` +
        `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">` +
        `<url><loc>${config.selfPublicUrl}/</loc><lastmod>${now}</lastmod><priority>1.0</priority></url>` +
        `</urlset>`
    );
  });

  app.get("/og-banner.svg", (_req, res) => {
    res.type("image/svg+xml").send(
      `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#080b11"/><text x="80" y="310" fill="#10b981" font-family="sans-serif" font-size="54" font-weight="bold">Cloud SEO, Social &amp; Paid Ads Autopilot</text></svg>`
    );
  });

  app.post("/api/conversions/capi", requireTokenIfConfigured, async (req, res) => {
    try {
      const out = await relayMetaConversionsApi(config, {
        ...req.body,
        ip: req.body?.ip || req.ip,
        userAgent: req.body?.userAgent || req.headers["user-agent"],
      });
      res.json(out);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.get("/api/cheat-matrix", (_req, res) => {
    res.json({
      ok: true,
      version: "2.0.0",
      socialMetaCheats: [
        "0.8s Dwell-Time 3D Centerpiece across 6 Adaptive Visual Archetypes",
        "3x Swipe Cliffhanger Conduit ([GESER CARA PAKAI ->]) on 2-Slide attached_media[]",
        "Save-Rate Cheat Sheet Slide 2 ([SIMPAN UNTUK SPRINT TIM])",
        "0% Outbound Link Penalty in Caption + 15s/20s Delayed First Comment Link & Question",
        "Engagement Velocity Formula: reactions + comments*4 + shares*8 + 2.0x Unicorn Spark Booster",
        "Kling 3.0 7-Slot Kinetic Camera Motion + .mp4 Binary Normalization",
        "8-Bucket Viral Velocity Formula: stars / ageDays^0.72 * youthBonus * freshBonus * langBonus",
        "Strict Anti-Slop Rejection Gate (zero buzzwords, zero em-dashes, zero markdown asterisks)",
      ],
      seoGeoCheats: [
        "12 Search & AI Crawler robots.txt Audit (OAI-SearchBot, GPTBot, ClaudeBot, PerplexityBot, Google-Extended)",
        "llms.txt + JSON-LD Schema + Question-H2 Answer-First AEO Citation Check",
        "Semrush ~550px (30-60 char) Title & Mobile Non-Truncated Meta Description Check",
        "Fractured Search Intent Classifier + 4 Winning SERP Gap Strategies",
        "Competitor Paid Ad Copy Hijack via OpenSERP v2.1 + Rank #4-#15 Striking-Distance Sniper",
      ],
      paidAdsCheats: [
        "Meta Andromeda Creative Diversity Check (>=3 Distinct Visual Archetypes)",
        "3-Stage Video Funnel Diagnostics (Thumbstop >=28% -> Hold >=14% -> Outbound CTR -> Conversion)",
        "Learning-Phase Safe Winner Scaling (+15% Max Step) & Zero-Conversion Bleeder Auto-Pause",
        "Google Ads Lost Impression Share Split (Budget Lost IS vs Ad Rank / Quality Score Lost IS)",
        "Organic-to-Paid Unicorn Spark Booster Gate (>=2.0x Median Velocity)",
      ],
      aiCrawlersTracked: AI_SEARCH_CRAWLERS,
      visualArchetypes: Object.keys(VISUAL_ARCHETYPES_6),
      bannedSlopPhrasesCount: ANTI_SLOP_BANNED_PHRASES.length,
    });
  });

  app.post("/api/social/score-unicorn", (req, res) => {
    const posts = Array.isArray(req.body?.posts) ? req.body.posts : [];
    const repoCandidate = req.body?.repo ? computeViralVelocityScore(req.body.repo) : null;
    res.json({
      ok: true,
      scoredPosts: scoreSocialPostVelocity(posts),
      repoViralVelocityScore: repoCandidate,
    });
  });

  app.get("/api/status", async (_req, res) => {
    const probes = await Promise.all([
      probeService("n8n", `${config.n8nPublicUrl}/healthz`),
      probeService("adclaw", `${config.adclawPublicUrl}/api/diagnostics/health`),
      probeService("serpbear", config.serpbearPublicUrl),
      probeService("openserp", `${config.openserpPublicUrl}/mega/engines`),
      probeService("searxng", `${config.searxngUrl}/healthz`),
      probeService("crawl4ai", `https://crawl4ai-production-295e66a1.up.railway.app/health`),
      probeService("umami", config.umamiPublicUrl || "https://umami-production-88859f12.up.railway.app/api/heartbeat"),
    ]);
    const recent = await store.recentSummary();
    res.json({
      ok: true,
      brands: config.brands,
      clusterServices: probes,
      schedules: scheduler.status(),
      workflowsBundled: listBundledWorkflows().length,
      recent,
    });
  });

  app.post("/api/seo/audit-all", requireTokenIfConfigured, async (_req, res) => {
    try {
      const results = [];
      for (const brand of config.brands) {
        const out = await runLiveSeoCycle(config, store, {
          targetUrl: brand.url,
          keyword: brand.keywords[0],
        });
        results.push(out);
      }
      res.json({ ok: true, count: results.length, results });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.get("/api/workflows", (_req, res) => {
    const workflows = listBundledWorkflows().map(({ workflowJson, ...meta }) => meta);
    res.json({ ok: true, count: workflows.length, workflows });
  });

  app.get("/api/pillars", (_req, res) => {
    res.json({ ok: true, pillars: EIGHT_ROTATING_PILLARS });
  });

  app.post("/api/seo/audit", requireTokenIfConfigured, async (req, res) => {
    try {
      const result = await runLiveSeoCycle(config, store, req.body || {});
      res.json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.post("/api/ads/optimize", requireTokenIfConfigured, async (req, res) => {
    try {
      const result = await runPaidAdsOptimizationCycle(config, store, req.body || {});
      res.json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.post("/api/social/dispatch", requireTokenIfConfigured, async (req, res) => {
    try {
      const result = await runSocialCadenceSlot(config, store, req.body || {});
      res.json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.post("/api/n8n/bootstrap", requireTokenIfConfigured, async (req, res) => {
    try {
      const result = await bootstrapWorkflowsToN8n(config, req.body?.apiKey || "");
      res.status(result.ok ? 200 : 400).json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  return { app, config, store, scheduler };
}

async function probeService(name, url) {
  const t0 = Date.now();
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    return {
      name,
      url,
      reachable: res.status < 500,
      status: res.status,
      latencyMs: Date.now() - t0,
    };
  } catch (err) {
    return {
      name,
      url,
      reachable: false,
      error: err.message,
      latencyMs: Date.now() - t0,
    };
  }
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, "/")}`) {
  createApp().then(({ app, config }) => {
    app.listen(config.port, "0.0.0.0", () => {
      console.log(
        `[seo-ads-social-cloud] listening on 0.0.0.0:${config.port} (TZ=${config.cronTimezone})`
      );
    });
  });
}
