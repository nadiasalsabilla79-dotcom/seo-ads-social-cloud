import crypto from "node:crypto";
import express from "express";
import QRCode from "qrcode";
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
  sanitizeAndAuditCaption,
} from "./cheatCodesEngine.js";
import { listBundledWorkflows, bootstrapWorkflowsToN8n } from "./n8nBootstrap.js";
import { relayMetaConversionsApi, buildUtmUrl } from "./capiEngine.js";
import {
  handleSerperBridgeSearch,
  fetchUmamiBrandStats,
  handleMcpJsonRpc,
  pingRedis,
  createShlinkShortUrl,
} from "./meshBridge.js";
import { uploadAdCreativeToMinio } from "./s3MinioClient.js";
import { verifyMetaConnection, publishAdToMetaApis } from "./metaPublisher.js";
import { CloudAutopilotScheduler } from "./scheduler.js";
import { renderDashboardHtml } from "./dashboardHtml.js";
import { renderAdsStudioHtml } from "./adsStudioHtml.js";

export async function createApp(customEnv = process.env) {
  const config = loadConfig(customEnv);
  const store = new CloudStore(config.databaseUrl);
  const dbState = await store.init();

  // Restore saved Meta API credentials from Cloud Postgres if previously connected via /ads-studio
  const savedMeta = await store.getRuntimeSetting("meta_api_config");
  if (savedMeta) {
    if (savedMeta.metaAccessToken && !config.metaAccessToken) config.metaAccessToken = savedMeta.metaAccessToken;
    if (savedMeta.metaPageId && !config.metaPageId) config.metaPageId = savedMeta.metaPageId;
    if (savedMeta.metaAdAccountId && !config.metaAdAccountId) config.metaAdAccountId = savedMeta.metaAdAccountId;
    if (savedMeta.metaIgUserId) config.metaIgUserId = savedMeta.metaIgUserId;
    if (savedMeta.metaPixelId) config.metaPixelId = savedMeta.metaPixelId;
  }

  const scheduler = new CloudAutopilotScheduler(config, store);
  scheduler.start();

  const studioToken = crypto
    .createHmac("sha256", config.autopilotApiToken || "ads-studio-open")
    .update("ads-studio-session-v5.1")
    .digest("hex");

  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "35mb" }));

  // Enterprise HTTP Security Headers
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });

  // Sliding-window IP rate limiter for mutation endpoints (60 req / 60s)
  const rateBuckets = new Map();
  const rateLimitMutations = (req, res, next) => {
    const ip = req.ip || "unknown";
    const now = Date.now();
    const bucket = (rateBuckets.get(ip) || []).filter((t) => now - t < 60000);
    if (bucket.length >= 60) {
      return res.status(429).json({ ok: false, error: "rate_limit_exceeded" });
    }
    bucket.push(now);
    rateBuckets.set(ip, bucket);
    return next();
  };

  const requireTokenIfConfigured = (req, res, next) => {
    if (!config.autopilotApiToken) return next();
    if (req.headers["x-studio-token"] === studioToken) return next();
    const header = req.headers.authorization || "";
    const token = header.replace(/^Bearer\s+/i, "").trim() || req.headers["x-api-token"];
    if (token !== config.autopilotApiToken) {
      return res.status(401).json({ ok: false, error: "unauthorized_missing_or_invalid_api_token" });
    }
    return next();
  };

  app.get("/", (_req, res) => {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.send(renderDashboardHtml(config));
  });

  app.get("/ads-studio", (_req, res) => {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.send(renderAdsStudioHtml(config, studioToken));
  });

  app.get("/api/qr", async (req, res) => {
    const targetUrl = String(req.query.url || config.targetDomain || "https://muse.deepocean.studio").trim();
    if (!/^https?:\/\//i.test(targetUrl)) {
      return res.status(400).json({ ok: false, error: "invalid_qr_url" });
    }
    try {
      const svg = await QRCode.toString(targetUrl, {
        type: "svg",
        margin: 2,
        width: 360,
        color: { dark: "#070a10", light: "#ffffff" },
      });
      res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=86400");
      return res.status(200).send(svg);
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.get("/healthz", (_req, res) => {
    res.json({
      ok: true,
      service: "seo-ads-social-cloud",
      version: "5.2.0",
      runtime: "railway-cloud",
      localDependencies: 0,
      authProtected: Boolean(config.autopilotApiToken),
      metaApiConfigured: Boolean(config.metaAccessToken),
      llmStandard: config.claudeModel,
      database: dbState.mode,
      timezone: config.cronTimezone,
      brandsConfigured: config.brands.map((b) => b.domain),
      adsStudioUrl: `${config.selfPublicUrl}/ads-studio`,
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
      `# Cloud SEO, Social Media & Paid Ads Autopilot (v5.1.0)\n` +
        `> 100% Railway Cloud 15-service mesh managing muse.deepocean.studio and daftarmitra.co.\n\n` +
        `- Health: ${config.selfPublicUrl}/healthz\n` +
        `- Visual Ad Upload Studio: ${config.selfPublicUrl}/ads-studio\n` +
        `- MCP Endpoint: ${config.selfPublicUrl}/mcp\n` +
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
        `<url><loc>${config.selfPublicUrl}/ads-studio</loc><lastmod>${now}</lastmod><priority>0.9</priority></url>` +
        `</urlset>`
    );
  });

  app.get("/og-banner.svg", (_req, res) => {
    res.type("image/svg+xml").send(
      `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#080b11"/><text x="80" y="310" fill="#10b981" font-family="sans-serif" font-size="54" font-weight="bold">Cloud SEO, Social &amp; Paid Ads Autopilot</text></svg>`
    );
  });

  // Native Serper.dev JSON Bridge for SerpBear (zero external SERP cost)
  app.get("/api/serper-bridge/search", async (req, res) => {
    const providedKey = String(req.query.apiKey || req.headers["x-api-key"] || "");
    const allowedKeys = new Set(
      [config.serpbearApiKey, config.autopilotApiToken, "railway-internal-mesh"].filter(Boolean)
    );
    if (allowedKeys.size > 0 && !allowedKeys.has(providedKey)) {
      return res.status(401).json({ error: "invalid_serper_bridge_key" });
    }
    try {
      const out = await handleSerperBridgeSearch(config, req.query);
      return res.json(out);
    } catch (err) {
      return res.status(500).json({ error: err.message, organic: [] });
    }
  });

  // Streamable HTTP MCP Endpoint for AdClaw & External AI Agents
  app.post("/mcp", requireTokenIfConfigured, async (req, res) => {
    try {
      const rpcOut = await handleMcpJsonRpc(config, store, req.body || {});
      if (rpcOut === null) {
        return res.status(202).end();
      }
      return res.json(rpcOut);
    } catch (err) {
      return res.status(500).json({
        jsonrpc: "2.0",
        id: req.body?.id ?? null,
        error: { code: -32000, message: err.message },
      });
    }
  });

  app.get("/api/cheat-matrix", (_req, res) => {
    res.json({
      ok: true,
      version: "4.0.0",
      socialMetaCheats: [
        "0.8s Dwell-Time 3D Centerpiece across 6 Adaptive Visual Archetypes",
        "3x Swipe Cliffhanger Conduit ([GESER CARA PAKAI ->]) on 2-Slide attached_media[]",
        "Save-Rate Cheat Sheet Slide 2 ([SIMPAN UNTUK SPRINT TIM])",
        "0% Outbound Link Penalty in Caption + 15s/20s Delayed First Comment Link & Question",
        "Engagement Velocity Formula: reactions + comments*4 + shares*8 + 2.0x Unicorn Spark Booster",
        "Kling 3.0 7-Slot Kinetic Camera Motion + .mp4 Binary Normalization",
        "8-Bucket Viral Velocity Formula: stars / ageDays^0.72 * youthBonus * freshBonus * langBonus",
        "Strict Anti-Slop Rejection Gate + 25-Post Postgres Anti-Duplication",
      ],
      seoGeoCheats: [
        "12 Search & AI Crawler robots.txt Audit (OAI-SearchBot, GPTBot, ClaudeBot, PerplexityBot, Google-Extended)",
        "Browserless Headless Chromium vs Raw HTML SPA Parity Detection",
        "Crawl4AI #1 Ranking Competitor Markdown Structure Teardown",
        "Fractured Search Intent Classifier + Dual-SERP (SearXNG + OpenSERP v2.1)",
        "Self-Hosted Serper.dev Bridge feeding SerpBear Daily Rank Tracker Free",
      ],
      paidAdsCheats: [
        "Meta Andromeda Creative Diversity Check (>=3 Distinct Visual Archetypes)",
        "3-Stage Video Funnel Diagnostics (Thumbstop >=28% -> Hold >=14% -> Outbound CTR -> Conversion)",
        "24-Hour Per-AdSet Scaling Cooldown (+15% Max Step without Learning Phase Reset)",
        "Google Ads Lost Impression Share Split (Budget Lost IS vs Ad Rank / Quality Score Lost IS)",
        "Server-Side Meta Conversions API (SHA-256 EMQ + Deterministic event_id Deduplication)",
      ],
      aiCrawlersTracked: AI_SEARCH_CRAWLERS,
      visualArchetypes: Object.keys(VISUAL_ARCHETYPES_6),
      bannedSlopPhrasesCount: ANTI_SLOP_BANNED_PHRASES.length,
    });
  });

  app.post("/api/social/score-unicorn", rateLimitMutations, (req, res) => {
    const posts = Array.isArray(req.body?.posts) ? req.body.posts : [];
    const repoCandidate = req.body?.repo ? computeViralVelocityScore(req.body.repo) : null;
    res.json({
      ok: true,
      scoredPosts: scoreSocialPostVelocity(posts),
      repoViralVelocityScore: repoCandidate,
    });
  });

  app.get("/api/status", async (_req, res) => {
    const browserlessProbeUrl = config.browserlessToken
      ? `${config.browserlessUrl}/json/version?token=${encodeURIComponent(config.browserlessToken)}`
      : "https://browserless-production-7ee06877.up.railway.app/pressure";

    const minioBucketUrl = config.minioPublicUrl || "https://bucket-production-804c1744.up.railway.app";
    const minioConsoleUrl = config.minioConsoleUrl || "https://console-production-0c14b9b5.up.railway.app";
    const shlinkProbeUrl = config.shlinkPublicUrl || "https://shlink-production-b1256b37.up.railway.app";
    const kumaProbeUrl = config.uptimeKumaUrl || "https://uptime-kuma-production-2e09c63c.up.railway.app";
    const umamiProbeUrl = config.umamiPublicUrl || "https://umami-production-88859f12.up.railway.app";

    const [httpProbes, pgProbe, redisProbe, umamiAnalytics, recent] = await Promise.all([
      Promise.all([
        probeService("n8n", `${config.n8nPublicUrl}/healthz`),
        probeService("adclaw", `${config.adclawPublicUrl}/api/diagnostics/health`),
        probeService("serpbear", config.serpbearPublicUrl),
        probeService("openserp", `${config.openserpPublicUrl}/mega/engines`),
        probeService("searxng", `${config.searxngUrl}/healthz`),
        probeService("browserless", browserlessProbeUrl),
        probeService("crawl4ai", "https://crawl4ai-production-295e66a1.up.railway.app/health"),
        probeService("umami", `${umamiProbeUrl}/api/heartbeat`),
        probeService("minio-s3", `${minioBucketUrl}/minio/health/live`),
        probeService("minio-console", minioConsoleUrl),
        probeService("shlink", `${shlinkProbeUrl}/rest/health`),
        probeService("uptime-kuma", kumaProbeUrl),
      ]),
      store.pingPostgres(),
      pingRedis(config.redisUrl),
      fetchUmamiBrandStats(config),
      store.recentSummary(),
    ]);

    const allServices = [
      { name: "seo-ads-autopilot", url: `${config.selfPublicUrl}/healthz`, reachable: true, status: 200, latencyMs: 1 },
      ...httpProbes,
      pgProbe,
      redisProbe,
    ];

    const all200 = allServices.every((s) => s.status === 200 && s.reachable === true);

    res.json({
      ok: true,
      version: "5.2.0",
      adsStudioUrl: `${config.selfPublicUrl}/ads-studio`,
      metaApiConfigured: Boolean(config.metaAccessToken),
      totalMeshServices: allServices.length,
      allServicesStrict200: all200,
      brands: config.brands,
      umamiAnalytics,
      clusterServices: allServices,
      schedules: scheduler.status(),
      workflowsBundled: listBundledWorkflows().length,
      recent,
    });
  });

  app.get("/api/meta/status", async (_req, res) => {
    try {
      const status = await verifyMetaConnection(config);
      res.json({ ok: true, ...status });
    } catch (err) {
      res.status(500).json({ ok: false, connected: false, error: err.message });
    }
  });

  app.post("/api/meta/connect", rateLimitMutations, requireTokenIfConfigured, async (req, res) => {
    try {
      const { metaAccessToken, metaPageId, metaAdAccountId, metaIgUserId, metaPixelId } = req.body || {};
      if (metaAccessToken) config.metaAccessToken = String(metaAccessToken).trim();
      if (metaPageId !== undefined) config.metaPageId = String(metaPageId).trim();
      if (metaAdAccountId !== undefined) config.metaAdAccountId = String(metaAdAccountId).trim();
      if (metaIgUserId !== undefined) config.metaIgUserId = String(metaIgUserId).trim();
      if (metaPixelId !== undefined) {
        config.metaPixelId = String(metaPixelId).trim();
        process.env.META_PIXEL_ID = config.metaPixelId;
      }

      await store.saveRuntimeSetting("meta_api_config", {
        metaAccessToken: config.metaAccessToken,
        metaPageId: config.metaPageId,
        metaAdAccountId: config.metaAdAccountId,
        metaIgUserId: config.metaIgUserId || "",
        metaPixelId: config.metaPixelId || "",
      });

      const verification = await verifyMetaConnection(config);
      res.json({ ok: true, savedToCloudPostgres: true, ...verification });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.get("/api/ads/campaigns", async (_req, res) => {
    try {
      const campaigns = await store.listUploadedAdCampaigns(30);
      res.json({ ok: true, count: campaigns.length, campaigns });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message, campaigns: [] });
    }
  });

  app.post("/api/ads/upload", rateLimitMutations, requireTokenIfConfigured, async (req, res) => {
    try {
      const {
        fileName = "creative.png",
        mimeType = "image/png",
        base64Data = "",
        brandDomain = "muse.deepocean.studio",
        campaignName = "Cloud Ad Campaign",
        channels = ["meta_paid_ads", "fb_ig_organic"],
        dailyBudgetIdr = 150000,
        cta = "SHOP_NOW",
        headline = "",
        primaryText = "",
        destinationUrl = "https://muse.deepocean.studio",
      } = req.body || {};

      if (!base64Data || String(base64Data).length < 16) {
        return res.status(400).json({ ok: false, error: "missing_creative_base64_data" });
      }

      // 1. Upload image/video directly to Railway MinIO S3 CDN (ads-media bucket)
      const mediaUpload = await uploadAdCreativeToMinio(config, {
        fileName,
        mimeType,
        base64Data,
      });

      // 2. Build UTM URL + Shlink Shortlink + SVG QR Code
      const campaignSlug = String(campaignName)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "")
        .slice(0, 36) || "cloud_campaign";
      const brandSlug = String(brandDomain).includes("daftarmitra") ? "daftarmitra" : "muse";
      const utmDest = buildUtmUrl(destinationUrl || `https://${brandDomain}`, {
        source: "ads_studio",
        medium: "paid_social",
        campaign: campaignSlug,
        content: mediaUpload.key.split("/").pop(),
      });
      const shortlink = await createShlinkShortUrl(config, utmDest, [brandSlug, "ads-studio"]);
      const finalShortUrl = shortlink.shortUrl || utmDest;
      const qrCodeUrl = `${config.selfPublicUrl}/api/qr?url=${encodeURIComponent(finalShortUrl)}`;

      // 3. Zero-Link-Penalty Caption Sanitizer + First Comment Package
      const copyAudit = sanitizeAndAuditCaption(primaryText, finalShortUrl);

      // 4. Dispatch live campaign payload to n8n webhook (/webhook/ads-upload-launch)
      const launchPayload = {
        brandDomain,
        campaignName,
        channels: Array.isArray(channels) ? channels : [String(channels)],
        dailyBudgetIdr: Number(dailyBudgetIdr || 0),
        cta,
        headline,
        cleanPrimaryText: copyAudit.cleanCaption || primaryText,
        firstCommentText: copyAudit.firstComment,
        destinationUrl: utmDest,
        shortUrl: finalShortUrl,
        qrCodeUrl,
        mediaUrl: mediaUpload.publicMediaUrl,
        mediaMime: mimeType,
        mediaBytes: mediaUpload.bytes,
        uploadedAt: new Date().toISOString(),
      };

      let n8nDispatch = { dispatched: false };
      try {
        const n8nRes = await fetch(`${config.n8nInternalUrl}/webhook/ads-upload-launch`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(launchPayload),
          signal: AbortSignal.timeout(8000),
        });
        n8nDispatch = { dispatched: true, ok: n8nRes.ok, status: n8nRes.status };
      } catch (err) {
        n8nDispatch = { dispatched: false, note: err.message };
      }

      // 5. Execute Direct Meta Graph v25.0 + Meta Ads Manager v25.0 Publishing (when token connected)
      const metaPublish = await publishAdToMetaApis(config, launchPayload);

      // 6. Persist in Cloud Postgres (ad_uploaded_campaigns)
      const campaign = await store.recordUploadedAdCampaign({
        brand_domain: brandDomain,
        campaign_name: campaignName,
        channels: Array.isArray(channels) ? channels.join(",") : String(channels),
        daily_budget_idr: Number(dailyBudgetIdr || 0),
        headline,
        primary_text: copyAudit.cleanCaption || primaryText,
        cta,
        destination_url: utmDest,
        short_url: finalShortUrl,
        media_url: mediaUpload.publicMediaUrl,
        media_mime: mimeType,
        status: metaPublish.executed ? "live_meta_dispatched" : n8nDispatch.ok ? "dispatched_to_n8n" : "stored_on_s3_ready",
        meta_payload: { copyAudit, shortlink, qrCodeUrl, n8nDispatch, metaPublish },
      });

      return res.status(200).json({
        ok: true,
        campaign,
        mediaUpload,
        shortlink,
        qrCodeUrl,
        n8nDispatch,
        metaPublish,
      });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.post("/api/shortlinks", rateLimitMutations, requireTokenIfConfigured, async (req, res) => {
    try {
      const out = await createShlinkShortUrl(config, req.body?.longUrl, req.body?.tags || []);
      res.json({ ok: true, ...out });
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

  app.post("/api/conversions/capi", rateLimitMutations, requireTokenIfConfigured, async (req, res) => {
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

  app.post("/api/seo/audit", rateLimitMutations, requireTokenIfConfigured, async (req, res) => {
    try {
      const result = await runLiveSeoCycle(config, store, req.body || {});
      res.json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.post("/api/seo/audit-all", rateLimitMutations, requireTokenIfConfigured, async (_req, res) => {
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

  app.post("/api/ads/optimize", rateLimitMutations, requireTokenIfConfigured, async (req, res) => {
    try {
      const result = await runPaidAdsOptimizationCycle(config, store, req.body || {});
      res.json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.post("/api/social/dispatch", rateLimitMutations, requireTokenIfConfigured, async (req, res) => {
    try {
      const result = await runSocialCadenceSlot(config, store, req.body || {});
      res.json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.post("/api/n8n/bootstrap", rateLimitMutations, requireTokenIfConfigured, async (req, res) => {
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
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    return {
      name,
      url: url.replace(/token=[^&]+/, "token=***"),
      reachable: res.status === 200,
      status: res.status,
      latencyMs: Date.now() - t0,
    };
  } catch (err) {
    return {
      name,
      url: url.replace(/token=[^&]+/, "token=***"),
      reachable: false,
      status: 0,
      error: err.message,
      latencyMs: Date.now() - t0,
    };
  }
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, "/")}`) {
  createApp().then(({ app, config }) => {
    app.listen(config.port, "0.0.0.0", () => {
      console.log(
        `[seo-ads-social-cloud v5.1.0] listening on 0.0.0.0:${config.port} (TZ=${config.cronTimezone})`
      );
    });
  });
}
