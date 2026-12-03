import test from "node:test";
import assert from "node:assert/strict";
import { analyzeHtmlSeo } from "../src/seoEngine.js";
import { evaluateAdCampaigns } from "../src/adsEngine.js";
import { selectPillarForSlot } from "../src/socialEngine.js";
import { listBundledWorkflows } from "../src/n8nBootstrap.js";
import { createApp } from "../src/index.js";

test("analyzeHtmlSeo scores complete SEO markup accurately", () => {
  const html = `<!doctype html><html><head>
    <title>Jasa Optimasi SEO & Automation Iklan Sosial Media Cloud</title>
    <meta name="description" content="Platform cloud otomatis untuk audit SEO harian, penjadwalan konten sosial media multi-platform, dan optimasi ROAS iklan berbayar 24/7." />
    <link rel="canonical" href="https://example.com/" />
    <meta property="og:title" content="Cloud SEO & Ads" />
    <meta property="og:image" content="https://example.com/og.png" />
    <script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization"}</script>
  </head><body><h1>Cloud SEO & Social Ads Autopilot</h1></body></html>`;

  const res = analyzeHtmlSeo(html, "https://example.com", 120, {
    hasRobotsTxt: true,
    hasSitemapXml: true,
  });

  assert.equal(res.seoScore, 100);
  assert.equal(res.issues.length, 0);
  assert.equal(res.h1Count, 1);
});

test("evaluateAdCampaigns triggers pause, fatigue refresh, and +15% winner scale", () => {
  const { summary, decisions } = evaluateAdCampaigns([
    { adsetId: "a1", name: "Winner", spend: 50, ctr: 2.5, frequency: 1.5, conversions: 10, roas: 3.4 },
    { adsetId: "a2", name: "Bleeder", spend: 20, ctr: 0.8, frequency: 1.2, conversions: 0, roas: 0 },
    { adsetId: "a3", name: "Fatigued", spend: 18, ctr: 0.6, frequency: 3.9, conversions: 2, roas: 1.5 },
  ]);

  assert.equal(summary.scaleCount, 1);
  assert.equal(summary.pauseCount, 1);
  assert.equal(summary.fatigueCount, 1);
  assert.equal(decisions[0].budgetDeltaPct, 15);
  assert.equal(decisions[1].action, "PAUSE_BLEEDING_ADSET");
  assert.equal(decisions[2].action, "REFRESH_FATIGUED_CREATIVE");
});

test("selectPillarForSlot rotates deterministically across 8 pillars", () => {
  const seen = new Set();
  const base = new Date("2026-12-03T00:00:00Z");
  for (let d = 0; d < 2; d++) {
    const dt = new Date(base.getTime() + d * 86400000);
    for (let s = 0; s < 4; s++) {
      seen.add(selectPillarForSlot(dt, s).index);
    }
  }
  assert.equal(seen.size, 8);
});

test("all 8 bundled cloud n8n workflows are valid, inactive by default, and free of executeCommand", () => {
  const workflows = listBundledWorkflows();
  assert.equal(workflows.length, 8);

  for (const wf of workflows) {
    assert.equal(wf.active, false, `${wf.file} must default to active: false`);
    const raw = JSON.stringify(wf.workflowJson);
    assert.equal(/executeCommand/i.test(raw), false, `${wf.file} must not use local executeCommand`);
    assert.equal(/claude-sonnet-5/i.test(raw), false, `${wf.file} must not use claude-sonnet-5`);
  }
});

test("HTTP control plane /healthz and /api/workflows respond 200", async () => {
  const { app, scheduler, store } = await createApp({
    AUTOPILOT_ENABLED: "true",
    DATABASE_URL: "",
  });

  const server = app.listen(0);
  try {
    const addr = server.address();
    const base = `http://127.0.0.1:${addr.port}`;

    const hRes = await fetch(`${base}/healthz`);
    assert.equal(hRes.status, 200);
    const hBody = await hRes.json();
    assert.equal(hBody.ok, true);
    assert.equal(hBody.localDependencies, 0);
    assert.equal(hBody.scheduledJobs, 6);

    const wRes = await fetch(`${base}/api/workflows`);
    assert.equal(wRes.status, 200);
    const wBody = await wRes.json();
    assert.equal(wBody.count, 8);
  } finally {
    scheduler.stop();
    await store.close();
    server.close();
  }
});
