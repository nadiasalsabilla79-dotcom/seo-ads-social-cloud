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
  decodeEmojiShortcodes,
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
import {
  verifyMetaConnection,
  publishAdToMetaApis,
  discoverMetaAssetsFromToken,
  syncMetaTokenToN8n,
} from "./metaPublisher.js";
import {
  scanAdPolicyCompliance,
  calculateUnitEconomics,
  generateMultiChannelAdPack,
  searchMetaTargeting,
  fetchLiveMetaCampaigns,
  mutateLiveMetaObject,
  listMetaCustomAudiences,
  createMetaProAudience,
  spyCompetitorAds,
  diagnoseAllMetaAdAccounts,
  updateMetaAccountSpendCap,
  estimateMetaDelivery,
  fetchMetaInsightsBreakdown,
  fetchMetaHierarchy,
  bulkMutateMetaObjects,
  listAndCreateMetaNativeRules,
  exportBulkCsv,
} from "./proAdsEngine.js";
import { CloudAutopilotScheduler } from "./scheduler.js";
import { renderDashboardHtml } from "./dashboardHtml.js";
import { renderAdsStudioHtml } from "./adsStudioHtml.js";
import { renderConnectMetaHtml } from "./connectMetaHtml.js";

export async function createApp(customEnv = process.env) {
  const config = loadConfig(customEnv);
  const store = new CloudStore(config.databaseUrl);
  const dbState = await store.init();

  // Restore saved Meta API & OAuth credentials from Cloud Postgres if previously connected
  const [savedMeta, savedOauth] = await Promise.all([
    store.getRuntimeSetting("meta_api_config"),
    store.getRuntimeSetting("meta_oauth_app"),
  ]);
  if (savedMeta) {
    if (savedMeta.metaAccessToken && !config.metaAccessToken) config.metaAccessToken = savedMeta.metaAccessToken;
    if (savedMeta.metaPageAccessToken && !config.metaPageAccessToken) config.metaPageAccessToken = savedMeta.metaPageAccessToken;
    if (savedMeta.metaPageId && !config.metaPageId) config.metaPageId = savedMeta.metaPageId;
    if (savedMeta.metaAdAccountId && !config.metaAdAccountId) config.metaAdAccountId = savedMeta.metaAdAccountId;
    if (savedMeta.metaIgUserId && !config.metaIgUserId) config.metaIgUserId = savedMeta.metaIgUserId;
    if (savedMeta.metaPixelId && !config.metaPixelId) {
      config.metaPixelId = savedMeta.metaPixelId;
      process.env.META_PIXEL_ID = config.metaPixelId;
    }
    if (Array.isArray(savedMeta.metaPagesCatalog)) config.metaPagesCatalog = savedMeta.metaPagesCatalog;
    if (Array.isArray(savedMeta.metaAdAccountsCatalog)) config.metaAdAccountsCatalog = savedMeta.metaAdAccountsCatalog;
  }
  if (savedOauth) {
    if (savedOauth.metaAppId && !config.metaAppId) config.metaAppId = savedOauth.metaAppId;
    if (savedOauth.metaAppSecret && !config.metaAppSecret) config.metaAppSecret = savedOauth.metaAppSecret;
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

  app.get("/connect-meta", (_req, res) => {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.send(renderConnectMetaHtml(config, studioToken));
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
      version: "7.0.0",
      runtime: "railway-cloud",
      localDependencies: 0,
      authProtected: Boolean(config.autopilotApiToken),
      metaApiConfigured: Boolean(config.metaAccessToken || config.metaPageAccessToken),
      llmStandard: config.claudeModel,
      database: dbState.mode,
      timezone: config.cronTimezone,
      brandsConfigured: config.brands.map((b) => b.domain),
      adsStudioUrl: `${config.selfPublicUrl}/ads-studio`,
      connectMetaUrl: `${config.selfPublicUrl}/connect-meta`,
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
      `# Cloud SEO, Social Media & Paid Ads Autopilot (v7.0.0)\n` +
        `> 100% Railway Cloud 15-service mesh managing muse.deepocean.studio and daftarmitra.co.\n\n` +
        `- Health: ${config.selfPublicUrl}/healthz\n` +
        `- Enterprise Pro Ads Studio: ${config.selfPublicUrl}/ads-studio\n` +
        `- Meta API Connection Wizard: ${config.selfPublicUrl}/connect-meta\n` +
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
        `<url><loc>${config.selfPublicUrl}/connect-meta</loc><lastmod>${now}</lastmod><priority>0.9</priority></url>` +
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
      version: "7.0.0",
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
      version: "7.0.0",
      adsStudioUrl: `${config.selfPublicUrl}/ads-studio`,
      connectMetaUrl: `${config.selfPublicUrl}/connect-meta`,
      metaApiConfigured: Boolean(config.metaAccessToken || config.metaPageAccessToken),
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

  app.get("/privacy", (_req, res) => {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.send(`<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Privacy Policy & User Data Deletion — DeepOcean Muse &amp; DaftarMitra Cloud Autopilot</title><style>body{font-family:system-ui,sans-serif;max-width:780px;margin:40px auto;padding:0 18px;background:#070a10;color:#e2e8f0;line-height:1.65}h1,h2{color:#38bdf8}a{color:#10b981}</style></head><body><h1>Privacy Policy &amp; User Data Deletion</h1><p>Layanan <strong>Muse DeepOcean &amp; DaftarMitra Cloud Autopilot</strong> (Meta App ID <code>1505019661525537</code>) mengelola kampanye iklan, analitik, dan aset halaman Facebook/Instagram resmi milik pemilik akun yang terhubung secara sah melalui Meta Marketing &amp; Graph API v25.0.</p><h2>Penggunaan Data</h2><ul><li>Data kampanye, insight, dan Page hanya digunakan untuk pembuatan dan optimasi iklan pemilik akun di <a href="https://muse.deepocean.studio/">muse.deepocean.studio</a> dan <a href="https://daftarmitra.co/">daftarmitra.co</a>.</li><li>Kami tidak memperjualbelikan atau membagikan data pribadi pengguna kepada pihak ketiga mana pun.</li></ul><h2>Penghapusan Data Pengguna (User Data Deletion)</h2><p>Anda dapat mencabut izin aplikasi kapan saja melalui Facebook Settings &rarr; Business Integrations atau menghubungi administrator domain terkait di <code>privacy@deepocean.studio</code> untuk penghapusan permanen token dan log terkait.</p></body></html>`);
  });

  app.get("/api/meta/status", async (_req, res) => {
    try {
      const status = await verifyMetaConnection(config);
      res.json({ ok: true, ...status });
    } catch (err) {
      res.status(500).json({ ok: false, connected: false, error: err.message });
    }
  });

  app.post("/api/meta/discover", rateLimitMutations, requireTokenIfConfigured, async (req, res) => {
    try {
      const token = String(req.body?.metaAccessToken || config.metaAccessToken || "").trim();
      const discovered = await discoverMetaAssetsFromToken(token, config.metaGraphVersion);
      res.status(discovered.ok ? 200 : 400).json(discovered);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.post("/api/meta/connect", rateLimitMutations, requireTokenIfConfigured, async (req, res) => {
    try {
      const body = req.body || {};
      const incomingToken = String(body.metaAccessToken || "").trim();
      if (incomingToken) config.metaAccessToken = incomingToken;

      const tokenForDiscovery = incomingToken || config.metaAccessToken || "";
      let discovered = null;
      if (tokenForDiscovery) {
        discovered = await discoverMetaAssetsFromToken(tokenForDiscovery, config.metaGraphVersion);
        if (Array.isArray(discovered?.pages) && discovered.pages.length > 0) {
          config.metaPagesCatalog = discovered.pages;
        }
        if (Array.isArray(discovered?.adAccounts) && discovered.adAccounts.length > 0) {
          config.metaAdAccountsCatalog = discovered.adAccounts;
        }
      }

      const explicitPageId = body.metaPageId !== undefined ? String(body.metaPageId).trim() : "";
      const autoPageId = discovered?.autoSelected?.pageId || "";
      const chosenPageId = explicitPageId || autoPageId;
      if (explicitPageId || autoPageId || body.metaPageId !== undefined) {
        config.metaPageId = chosenPageId;
      }

      const explicitPageToken = body.metaPageAccessToken !== undefined ? String(body.metaPageAccessToken).trim() : "";
      const matchedPage = (discovered?.pages || config.metaPagesCatalog || []).find((p) => p.id === config.metaPageId);
      const autoPageToken = matchedPage?.accessToken || discovered?.autoSelected?.pageAccessToken || "";
      if (explicitPageToken || autoPageToken) {
        config.metaPageAccessToken = explicitPageToken || autoPageToken;
      }

      const explicitIg = body.metaIgUserId !== undefined ? String(body.metaIgUserId).trim() : "";
      const autoIg = matchedPage?.igUserId || discovered?.autoSelected?.igUserId || "";
      if (explicitIg || autoIg || body.metaIgUserId !== undefined) {
        config.metaIgUserId = explicitIg || autoIg;
      }

      const explicitAcct = body.metaAdAccountId !== undefined ? String(body.metaAdAccountId).trim() : "";
      const autoAcct = discovered?.autoSelected?.adAccountId || "";
      if (explicitAcct || autoAcct || body.metaAdAccountId !== undefined) {
        config.metaAdAccountId = explicitAcct || autoAcct;
      }

      const matchedAcct = (discovered?.adAccounts || config.metaAdAccountsCatalog || []).find(
        (a) => a.id === config.metaAdAccountId
      );
      const explicitPixel = body.metaPixelId !== undefined ? String(body.metaPixelId).trim() : "";
      const autoPixel = matchedAcct?.pixels?.[0]?.id || discovered?.autoSelected?.pixelId || "";
      if (explicitPixel || autoPixel || body.metaPixelId !== undefined) {
        config.metaPixelId = explicitPixel || autoPixel;
        process.env.META_PIXEL_ID = config.metaPixelId;
      }

      await store.saveRuntimeSetting("meta_api_config", {
        metaAccessToken: config.metaAccessToken,
        metaPageAccessToken: config.metaPageAccessToken || "",
        metaPageId: config.metaPageId,
        metaAdAccountId: config.metaAdAccountId,
        metaIgUserId: config.metaIgUserId || "",
        metaPixelId: config.metaPixelId || "",
        metaPagesCatalog: config.metaPagesCatalog || [],
        metaAdAccountsCatalog: config.metaAdAccountsCatalog || [],
      });

      const n8nSync = await syncMetaTokenToN8n(config, {
        userToken: config.metaAccessToken,
        pageToken: config.metaPageAccessToken || config.metaAccessToken,
      });
      const verification = await verifyMetaConnection(config);
      res.json({
        ok: true,
        savedToCloudPostgres: true,
        n8nSync,
        discoveredPagesCount: (config.metaPagesCatalog || []).length,
        discoveredAdAccountsCount: (config.metaAdAccountsCatalog || []).length,
        ...verification,
      });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.post("/api/meta/oauth-config", rateLimitMutations, requireTokenIfConfigured, async (req, res) => {
    try {
      const metaAppId = String(req.body?.metaAppId || "").trim();
      const metaAppSecret = String(req.body?.metaAppSecret || "").trim();
      if (!metaAppId || !metaAppSecret) {
        return res.status(400).json({ ok: false, error: "metaAppId_and_metaAppSecret_required" });
      }
      config.metaAppId = metaAppId;
      config.metaAppSecret = metaAppSecret;
      await store.saveRuntimeSetting("meta_oauth_app", { metaAppId, metaAppSecret });
      return res.json({
        ok: true,
        startUrl: "/auth/meta/start",
        callbackUrl: `${config.selfPublicUrl}/auth/meta/callback`,
      });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.get("/auth/meta/start", (req, res) => {
    if (!config.metaAppId || !config.metaAppSecret) {
      return res.redirect("/connect-meta?oauth_error=meta_app_id_or_secret_not_configured");
    }
    const nonce = crypto.randomBytes(16).toString("hex");
    const sig = crypto.createHmac("sha256", studioToken).update(nonce).digest("hex");
    const state = `${nonce}.${sig}`;
    res.setHeader(
      "Set-Cookie",
      `meta_oauth_state=${state}; HttpOnly; Path=/; Max-Age=600; SameSite=Lax${config.selfPublicUrl.startsWith("https") ? "; Secure" : ""}`
    );
    const redirectUri = `${config.selfPublicUrl}/auth/meta/callback`;
    const scope = [
      "pages_show_list",
      "pages_read_engagement",
      "pages_manage_posts",
      "publish_video",
      "ads_management",
      "ads_read",
    ].join(",");
    const authUrl =
      `https://www.facebook.com/${config.metaGraphVersion}/dialog/oauth` +
      `?client_id=${encodeURIComponent(config.metaAppId)}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&state=${encodeURIComponent(state)}` +
      `&scope=${encodeURIComponent(scope)}`;
    return res.redirect(authUrl);
  });

  app.get("/auth/meta/callback", async (req, res) => {
    try {
      if (req.query.error) {
        return res.redirect(`/connect-meta?oauth_error=${encodeURIComponent(String(req.query.error_description || req.query.error))}`);
      }
      const code = String(req.query.code || "");
      const state = String(req.query.state || "");
      const cookies = Object.fromEntries(
        String(req.headers.cookie || "")
          .split(";")
          .map((p) => p.trim().split("="))
          .filter((kv) => kv.length >= 2)
          .map(([k, ...v]) => [k, v.join("=")])
      );
      const cookieState = cookies.meta_oauth_state || "";
      const [nonce, sig] = state.split(".");
      const expectedSig = nonce ? crypto.createHmac("sha256", studioToken).update(nonce).digest("hex") : "";
      const stateValid =
        Boolean(code && state && cookieState && sig && expectedSig) &&
        state.length === cookieState.length &&
        crypto.timingSafeEqual(Buffer.from(state), Buffer.from(cookieState)) &&
        sig.length === expectedSig.length &&
        crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig));

      if (!stateValid) {
        return res.redirect("/connect-meta?oauth_error=invalid_oauth_state");
      }

      const redirectUri = `${config.selfPublicUrl}/auth/meta/callback`;
      const tokenUrl =
        `https://graph.facebook.com/${config.metaGraphVersion}/oauth/access_token` +
        `?client_id=${encodeURIComponent(config.metaAppId)}` +
        `&redirect_uri=${encodeURIComponent(redirectUri)}` +
        `&client_secret=${encodeURIComponent(config.metaAppSecret)}` +
        `&code=${encodeURIComponent(code)}`;
      const tokRes = await fetch(tokenUrl, { signal: AbortSignal.timeout(15000) });
      const tokBody = await tokRes.json().catch(() => ({}));
      if (!tokRes.ok || !tokBody.access_token) {
        return res.redirect(`/connect-meta?oauth_error=${encodeURIComponent(tokBody.error?.message || "token_exchange_failed")}`);
      }

      let finalToken = tokBody.access_token;
      // Upgrade short-lived user token to 60-day long-lived user token
      const llUrl =
        `https://graph.facebook.com/${config.metaGraphVersion}/oauth/access_token` +
        `?grant_type=fb_exchange_token` +
        `&client_id=${encodeURIComponent(config.metaAppId)}` +
        `&client_secret=${encodeURIComponent(config.metaAppSecret)}` +
        `&fb_exchange_token=${encodeURIComponent(finalToken)}`;
      const llRes = await fetch(llUrl, { signal: AbortSignal.timeout(15000) }).catch(() => null);
      if (llRes && llRes.ok) {
        const llBody = await llRes.json().catch(() => ({}));
        if (llBody.access_token) finalToken = llBody.access_token;
      }

      const discovered = await discoverMetaAssetsFromToken(finalToken, config.metaGraphVersion);
      config.metaAccessToken = finalToken;
      if (Array.isArray(discovered.pages) && discovered.pages.length > 0) config.metaPagesCatalog = discovered.pages;
      if (Array.isArray(discovered.adAccounts) && discovered.adAccounts.length > 0) {
        config.metaAdAccountsCatalog = discovered.adAccounts;
      }
      if (discovered.autoSelected?.pageId) config.metaPageId = discovered.autoSelected.pageId;
      if (discovered.autoSelected?.pageAccessToken) config.metaPageAccessToken = discovered.autoSelected.pageAccessToken;
      if (discovered.autoSelected?.igUserId) config.metaIgUserId = discovered.autoSelected.igUserId;
      if (discovered.autoSelected?.adAccountId) config.metaAdAccountId = discovered.autoSelected.adAccountId;
      if (discovered.autoSelected?.pixelId) {
        config.metaPixelId = discovered.autoSelected.pixelId;
        process.env.META_PIXEL_ID = config.metaPixelId;
      }

      await store.saveRuntimeSetting("meta_api_config", {
        metaAccessToken: config.metaAccessToken,
        metaPageAccessToken: config.metaPageAccessToken || "",
        metaPageId: config.metaPageId || "",
        metaAdAccountId: config.metaAdAccountId || "",
        metaIgUserId: config.metaIgUserId || "",
        metaPixelId: config.metaPixelId || "",
        metaPagesCatalog: config.metaPagesCatalog || [],
        metaAdAccountsCatalog: config.metaAdAccountsCatalog || [],
      });

      await syncMetaTokenToN8n(config, {
        userToken: config.metaAccessToken,
        pageToken: config.metaPageAccessToken || config.metaAccessToken,
      });
      return res.redirect("/connect-meta?connected=1");
    } catch (err) {
      return res.redirect(`/connect-meta?oauth_error=${encodeURIComponent(err.message)}`);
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
        metaPageId = "",
        metaAdAccountId = "",
        metaAdStatus = "PAUSED",
        objective = "OUTCOME_TRAFFIC",
        adFormat = "SINGLE_MEDIA",
        placementPreset = "ADVANTAGE_PLUS",
        carouselCards = [],
        useWhatsappLink = false,
        whatsappNumber = "",
        whatsappPrefill = "",
        conversionEvent = "PURCHASE",
        budgetMode = "ABO",
        bidStrategy = "LOWEST_COST_WITHOUT_CAP",
        bidAmountIdr = 25000,
        minRoasFloor = 2.5,
        ageMin = 18,
        ageMax = 55,
        gender = "all",
        advantageAudience = true,
        interests = [],
        cities = [],
        includeAudienceIds = [],
        excludeAudienceIds = [],
        dcoEnabled = false,
        headlineVariants = [],
        primaryTextVariants = [],
        channels = ["meta_paid_ads", "fb_ig_organic"],
        dailyBudgetIdr = 150000,
        cta = "SHOP_NOW",
        headline = "",
        primaryText = "",
        preserveExactCaption = true,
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

      // 3. Emoji Shortcode Decode + Exact Caption Preservation (or Zero-Link Organic Sanitizer)
      const normalizedPrimaryText = decodeEmojiShortcodes(String(primaryText || ""));
      const copyAudit = sanitizeAndAuditCaption(normalizedPrimaryText, finalShortUrl);
      const finalPrimaryText =
        preserveExactCaption !== false
          ? normalizedPrimaryText.trim()
          : (copyAudit.cleanCaption || normalizedPrimaryText);

      // 4. Dispatch live campaign payload to n8n webhook (/webhook/ads-upload-launch)
      const launchPayload = {
        brandDomain,
        campaignName,
        fileName,
        cleanBase64: base64Data,
        metaPageId: String(metaPageId || config.metaPageId || "").trim(),
        metaAdAccountId: String(metaAdAccountId || config.metaAdAccountId || "").trim(),
        metaAdStatus: metaAdStatus === "ACTIVE" ? "ACTIVE" : "PAUSED",
        objective,
        adFormat,
        placementPreset,
        carouselCards: Array.isArray(carouselCards) ? carouselCards : [],
        useWhatsappLink: Boolean(useWhatsappLink),
        whatsappNumber: String(whatsappNumber || "").trim(),
        whatsappPrefill: String(whatsappPrefill || "").trim(),
        conversionEvent,
        budgetMode,
        bidStrategy,
        bidAmountIdr: Number(bidAmountIdr || 25000),
        minRoasFloor: Number(minRoasFloor || 2.5),
        ageMin: Number(ageMin || 18),
        ageMax: Number(ageMax || 55),
        gender,
        advantageAudience: advantageAudience !== false,
        interests: Array.isArray(interests) ? interests : [],
        cities: Array.isArray(cities) ? cities : [],
        includeAudienceIds: Array.isArray(includeAudienceIds) ? includeAudienceIds : [],
        excludeAudienceIds: Array.isArray(excludeAudienceIds) ? excludeAudienceIds : [],
        dcoEnabled: Boolean(dcoEnabled),
        headlineVariants: Array.isArray(headlineVariants) ? headlineVariants : [],
        primaryTextVariants: Array.isArray(primaryTextVariants) ? primaryTextVariants : [],
        channels: Array.isArray(channels) ? channels : [String(channels)],
        dailyBudgetIdr: Number(dailyBudgetIdr || 0),
        cta,
        headline,
        cleanPrimaryText: finalPrimaryText,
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
        primary_text: finalPrimaryText,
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

  app.get("/api/ads/pro/targeting-search", async (req, res) => {
    try {
      const out = await searchMetaTargeting(config, {
        type: String(req.query.type || "interest"),
        q: String(req.query.q || ""),
        countryCode: String(req.query.countryCode || "ID"),
        limit: Number(req.query.limit || 12),
      });
      res.status(out.ok ? 200 : 400).json(out);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message, items: [] });
    }
  });

  app.get("/api/ads/pro/live-campaigns", async (req, res) => {
    try {
      const out = await fetchLiveMetaCampaigns(config, String(req.query.adAccountId || ""));
      res.status(out.ok ? 200 : 400).json(out);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message, campaigns: [] });
    }
  });

  app.post("/api/ads/pro/campaign-action", rateLimitMutations, requireTokenIfConfigured, async (req, res) => {
    try {
      const out = await mutateLiveMetaObject(config, req.body || {});
      res.status(out.ok ? 200 : 400).json(out);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.get("/api/ads/pro/audiences", async (req, res) => {
    try {
      const out = await listMetaCustomAudiences(config, String(req.query.adAccountId || ""));
      res.status(out.ok ? 200 : 400).json(out);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message, audiences: [] });
    }
  });

  app.post("/api/ads/pro/audiences/create", rateLimitMutations, requireTokenIfConfigured, async (req, res) => {
    try {
      const out = await createMetaProAudience(config, req.body || {});
      res.status(out.ok ? 200 : 400).json(out);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.post("/api/ads/pro/policy-scan", rateLimitMutations, requireTokenIfConfigured, (req, res) => {
    try {
      res.json(scanAdPolicyCompliance(req.body || {}));
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.post("/api/ads/pro/unit-economics", rateLimitMutations, requireTokenIfConfigured, (req, res) => {
    try {
      res.json(calculateUnitEconomics(req.body || {}));
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.get("/api/ads/pro/rules", async (_req, res) => {
    try {
      const saved = (await store.getRuntimeSetting("pro_ads_rules")) || {
        minRoas: 1.2,
        scaleRoas: 2.8,
        maxZeroConvSpend: 15,
        maxFatigueFrequency: 3.2,
        minCtrPct: 0.9,
        minThumbstopPct: 28,
        minHoldRatePct: 14,
      };
      res.json({ ok: true, rules: saved });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.post("/api/ads/pro/rules", rateLimitMutations, requireTokenIfConfigured, async (req, res) => {
    try {
      const b = req.body || {};
      const rules = {
        minRoas: Number(b.minRoas ?? 1.2),
        scaleRoas: Number(b.scaleRoas ?? 2.8),
        maxZeroConvSpend: Number(b.maxZeroConvSpend ?? 15),
        maxFatigueFrequency: Number(b.maxFatigueFrequency ?? 3.2),
        minCtrPct: Number(b.minCtrPct ?? 0.9),
        minThumbstopPct: Number(b.minThumbstopPct ?? 28),
        minHoldRatePct: Number(b.minHoldRatePct ?? 14),
      };
      await store.saveRuntimeSetting("pro_ads_rules", rules);
      res.json({ ok: true, savedToCloudPostgres: true, rules });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.post("/api/ads/pro/competitor-spy", rateLimitMutations, requireTokenIfConfigured, async (req, res) => {
    try {
      res.json(await spyCompetitorAds(config, req.body || {}));
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.post("/api/ads/pro/multichannel-pack", rateLimitMutations, requireTokenIfConfigured, (req, res) => {
    try {
      res.json(generateMultiChannelAdPack(req.body || {}));
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.get("/api/ads/pro/account-diagnostics", async (_req, res) => {
    try {
      const out = await diagnoseAllMetaAdAccounts(config);
      res.status(out.ok ? 200 : 400).json(out);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message, accounts: [] });
    }
  });

  app.post("/api/ads/pro/spend-cap", rateLimitMutations, requireTokenIfConfigured, async (req, res) => {
    try {
      const out = await updateMetaAccountSpendCap(config, req.body || {});
      res.status(out.ok ? 200 : 400).json(out);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.post("/api/ads/pro/delivery-estimate", rateLimitMutations, requireTokenIfConfigured, async (req, res) => {
    try {
      const out = await estimateMetaDelivery(config, req.body || {});
      res.status(out.ok ? 200 : 400).json(out);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.get("/api/ads/pro/breakdowns", async (req, res) => {
    try {
      const out = await fetchMetaInsightsBreakdown(config, {
        adAccountId: String(req.query.adAccountId || ""),
        dimension: String(req.query.dimension || "placement"),
        datePreset: String(req.query.datePreset || "maximum"),
      });
      res.status(out.ok ? 200 : 400).json(out);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message, rows: [] });
    }
  });

  app.get("/api/ads/pro/hierarchy", async (req, res) => {
    try {
      const out = await fetchMetaHierarchy(config, {
        adAccountId: String(req.query.adAccountId || ""),
        level: String(req.query.level || "adsets"),
        campaignId: String(req.query.campaignId || ""),
      });
      res.status(out.ok ? 200 : 400).json(out);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message, items: [] });
    }
  });

  app.post("/api/ads/pro/bulk-action", rateLimitMutations, requireTokenIfConfigured, async (req, res) => {
    try {
      const out = await bulkMutateMetaObjects(config, req.body || {});
      res.status(out.ok ? 200 : 400).json(out);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.get("/api/ads/pro/native-rules", async (req, res) => {
    try {
      const out = await listAndCreateMetaNativeRules(config, {
        mode: "LIST",
        adAccountId: String(req.query.adAccountId || ""),
      });
      res.status(out.ok ? 200 : 400).json(out);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message, rules: [] });
    }
  });

  app.post("/api/ads/pro/native-rules", rateLimitMutations, requireTokenIfConfigured, async (req, res) => {
    try {
      const out = await listAndCreateMetaNativeRules(config, req.body || {});
      res.status(out.ok ? 200 : 400).json(out);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.get("/api/ads/pro/export-csv", (req, res) => {
    try {
      const exported = exportBulkCsv({
        platform: String(req.query.platform || "google_ads_editor"),
        brandDomain: String(req.query.brandDomain || "muse.deepocean.studio"),
        campaignName: String(req.query.campaignName || ""),
        dailyBudgetIdr: Number(req.query.dailyBudgetIdr || 150000),
        destinationUrl: String(req.query.destinationUrl || ""),
      });
      res.setHeader("Content-Type", exported.mimeType);
      res.setHeader("Content-Disposition", `attachment; filename="${exported.filename}"`);
      res.status(200).send(exported.csv);
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.post("/api/ads/optimize", rateLimitMutations, requireTokenIfConfigured, async (req, res) => {
    try {
      const savedRules = (await store.getRuntimeSetting("pro_ads_rules")) || {};
      const mergedInput = {
        ...(req.body || {}),
        rules: { ...savedRules, ...(req.body?.rules || {}) },
      };
      const result = await runPaidAdsOptimizationCycle(config, store, mergedInput);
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
        `[seo-ads-social-cloud v7.0.0] listening on 0.0.0.0:${config.port} (TZ=${config.cronTimezone})`
      );
    });
  });
}
