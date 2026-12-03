import express from "express";
import { loadConfig } from "./config.js";
import { CloudStore } from "./db.js";
import { runLiveSeoCycle } from "./seoEngine.js";
import { runPaidAdsOptimizationCycle } from "./adsEngine.js";
import { runSocialCadenceSlot, EIGHT_ROTATING_PILLARS } from "./socialEngine.js";
import { listBundledWorkflows, bootstrapWorkflowsToN8n } from "./n8nBootstrap.js";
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
      runtime: "railway-cloud",
      localDependencies: 0,
      llmStandard: config.claudeModel,
      database: dbState.mode,
      timezone: config.cronTimezone,
      scheduledJobs: scheduler.jobs.length,
      timestamp: new Date().toISOString(),
    });
  });

  app.get("/api/status", async (_req, res) => {
    const probes = await Promise.all([
      probeService("n8n", `${config.n8nPublicUrl}/healthz`),
      probeService("adclaw", `${config.adclawPublicUrl}/api/diagnostics/health`),
      probeService("serpbear", config.serpbearPublicUrl),
      probeService("openserp", `${config.openserpPublicUrl}/mega/engines`),
    ]);
    const recent = await store.recentSummary();
    res.json({
      ok: true,
      clusterServices: probes,
      schedules: scheduler.status(),
      workflowsBundled: listBundledWorkflows().length,
      recent,
    });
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
