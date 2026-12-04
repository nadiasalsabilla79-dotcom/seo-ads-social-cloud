import test from "node:test";
import assert from "node:assert/strict";
import { analyzeHtmlSeo } from "../src/seoEngine.js";
import { evaluateAdCampaigns } from "../src/adsEngine.js";
import { selectPillarForSlot } from "../src/socialEngine.js";
import {
  auditAiCrawlerAccess,
  classifySerpIntentAndGaps,
  computeViralVelocityScore,
  scoreSocialPostVelocity,
  sanitizeAndAuditCaption,
  decodeEmojiShortcodes,
  buildMediaCheatPrompts,
} from "../src/cheatCodesEngine.js";
import {
  scanAdPolicyCompliance,
  calculateUnitEconomics,
  generateMultiChannelAdPack,
} from "../src/proAdsEngine.js";
import { listBundledWorkflows } from "../src/n8nBootstrap.js";
import { createApp } from "../src/index.js";

test("analyzeHtmlSeo scores complete SEO + GEO AI crawler markup accurately", () => {
  const html = `<!doctype html><html><head>
    <title>Jasa Optimasi SEO & Automation Iklan Sosial Media Cloud</title>
    <meta name="description" content="Platform cloud otomatis untuk audit SEO harian, penjadwalan konten sosial media multi-platform, dan optimasi ROAS iklan berbayar." />
    <link rel="canonical" href="https://example.com/" />
    <meta property="og:title" content="Cloud SEO & Ads" />
    <meta property="og:image" content="https://example.com/og.png" />
    <script type="application/ld+json">{"@context":"https://schema.org","@type":"FAQPage"}</script>
  </head><body><h1>Cloud SEO & Social Ads Autopilot</h1><h2>Bagaimana cara kerja otomasi ROAS?</h2></body></html>`;

  const res = analyzeHtmlSeo(html, "https://example.com", 120, {
    hasRobotsTxt: true,
    robotsTxtBody: "User-agent: *\nAllow: /\n",
    hasSitemapXml: true,
    hasLlmsTxt: true,
  });

  assert.equal(res.seoScore, 100);
  assert.equal(res.issues.length, 0);
  assert.equal(res.aeoQuestionH2Count, 1);
  assert.equal(res.aiCrawlers.oaiSearchAllowed, true);
});

test("auditAiCrawlerAccess detects blocked OAI-SearchBot and PerplexityBot", () => {
  const audit = auditAiCrawlerAccess("User-agent: OAI-SearchBot\nDisallow: /\nUser-agent: PerplexityBot\nDisallow: /");
  assert.equal(audit.oaiSearchAllowed, false);
  assert.equal(audit.perplexityAllowed, false);
  assert.equal(audit.claudeAllowed, true);
});

test("evaluateAdCampaigns diagnoses 3-stage video funnel, Google Lost IS, and Andromeda diversity", () => {
  const { summary, decisions } = evaluateAdCampaigns([
    { adsetId: "a1", name: "Winner", spend: 50, ctr: 2.5, frequency: 1.5, thumbstopPct: 36, holdRatePct: 18, conversions: 10, roas: 3.4, budgetLostIsPct: 28 },
    { adsetId: "a2", name: "HookFail", spend: 20, ctr: 0.8, frequency: 1.2, thumbstopPct: 19, holdRatePct: 16, conversions: 0, roas: 0 },
    { adsetId: "a3", name: "RankLost", spend: 18, ctr: 1.7, frequency: 1.4, conversions: 2, roas: 1.6, rankLostIsPct: 42 },
  ]);

  assert.equal(summary.scaleCount, 1);
  assert.equal(summary.pauseCount, 1);
  assert.ok(summary.andromedaCreativeDiversityWarning);
  assert.equal(decisions[1].creativeDiagnosis, "REPLACE_0_3S_HOOK_ONLY");
  assert.equal(decisions[2].action, "FIX_QUALITY_SCORE_AND_AD_RANK");

  // 24-hour scaling cooldown prevents >20%/day Meta learning reset
  const cooldownEval = evaluateAdCampaigns(
    [{ adsetId: "a1", name: "Winner", spend: 50, ctr: 2.5, frequency: 1.5, conversions: 10, roas: 3.4 }],
    {},
    new Set(["a1"])
  );
  assert.equal(cooldownEval.decisions[0].action, "HOLD_24H_SCALING_COOLDOWN");
});

test("sanitizeAndAuditCaption, media prompts, and Unicorn velocity match repo cheat codes", () => {
  const decoded = decodeEmojiShortcodes(":ocean: MUSE :robot: :gift: :infinity:");
  assert.equal(decoded, "\u{1F30A} MUSE \u{1F916} \u{1F381} \u267E\uFE0F");
  assert.equal(
    decodeEmojiShortcodes("\u{1F680} **MAU JADI MITRA?**\n*Catatan: resmi*"),
    "\u{1F680} MAU JADI MITRA?\nCatatan: resmi"
  );

  const cap = sanitizeAndAuditCaption("Hasil nyata — cek https://example.com di **TikTok** sekarang!", "https://example.com");
  assert.equal(cap.outboundLinksInCaption, 0);
  assert.equal(/https?:\/\//.test(cap.cleanCaption), false);
  assert.equal(/[—*]/.test(cap.cleanCaption), false);

  const media = buildMediaCheatPrompts({ archetype: "CLI_TERMINAL", headline6Words: "Satu Dua Tiga Empat Lima Enam Tujuh" });
  assert.ok(media.slide1Prompt.includes("[GESER CARA PAKAI ->]"));
  assert.ok(media.slide2Prompt.includes("[SIMPAN UNTUK SPRINT TIM]"));
  assert.ok(media.kling7SlotPrompt.includes("[7. Negative Hygiene]"));

  const posts = scoreSocialPostVelocity([
    { id: "p1", reactions: 10, comments: 2, shares: 1 },
    { id: "p2", reactions: 12, comments: 2, shares: 1 },
    { id: "p3", reactions: 30, comments: 15, shares: 12 },
  ]);
  assert.equal(posts[0].id, "p3");
  assert.equal(posts[0].unicornSparkCandidate, true);

  assert.ok(computeViralVelocityScore({ stars: 2400, ageDays: 45, daysSincePush: 2 }) > 150);
  assert.equal(classifySerpIntentAndGaps("jasa seo murah", [], [{ title: "Ad1" }]).primaryIntent, "transactional");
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

test("all 11 bundled cloud n8n workflows are valid, inactive by default, and free of executeCommand", () => {
  const workflows = listBundledWorkflows();
  assert.equal(workflows.length, 11);

  for (const wf of workflows) {
    assert.equal(wf.active, false, `${wf.file} must default to active: false`);
    const raw = JSON.stringify(wf.workflowJson);
    assert.equal(/executeCommand/i.test(raw), false, `${wf.file} must not use local executeCommand`);
    assert.equal(/claude-sonnet-5/i.test(raw), false, `${wf.file} must not use claude-sonnet-5`);
  }
});

test("HTTP control plane v4.0.0, MCP server, Serper bridge, Auth guard, and self-SEO 100/100 pass", async () => {
  const { app, scheduler, store } = await createApp({
    AUTOPILOT_ENABLED: "true",
    DATABASE_URL: "",
    AUTOPILOT_API_TOKEN: "sec_test_token_99",
    SELF_PUBLIC_URL: "https://seo-ads-autopilot-production.up.railway.app",
  });

  const server = app.listen(0);
  try {
    const addr = server.address();
    const base = `http://127.0.0.1:${addr.port}`;

    const hRes = await fetch(`${base}/healthz`);
    assert.equal(hRes.status, 200);
    const hBody = await hRes.json();
    assert.equal(hBody.version, "7.0.0");
    assert.equal(hBody.authProtected, true);
    assert.equal(hBody.scheduledJobs, 7);
    assert.deepEqual(hBody.brandsConfigured, ["muse.deepocean.studio", "daftarmitra.co"]);

    // Verify Visual Ad Upload Studio (/ads-studio), Connect Meta Wizard (/connect-meta), /privacy, QR SVG endpoint (/api/qr), Meta status, CSV export, and campaigns feed
    const [studioRes, connectMetaRes, privacyRes, qrRes, campRes, metaRes, csvGoogleRes, csvTikTokRes] = await Promise.all([
      fetch(`${base}/ads-studio`),
      fetch(`${base}/connect-meta`),
      fetch(`${base}/privacy`),
      fetch(`${base}/api/qr?url=${encodeURIComponent("https://muse.deepocean.studio")}`),
      fetch(`${base}/api/ads/campaigns`),
      fetch(`${base}/api/meta/status`),
      fetch(`${base}/api/ads/pro/export-csv?platform=google_ads_editor&brandDomain=muse.deepocean.studio`),
      fetch(`${base}/api/ads/pro/export-csv?platform=tiktok_ads&brandDomain=daftarmitra.co`),
    ]);
    assert.equal(privacyRes.status, 200);
    assert.ok((await privacyRes.text()).includes("User Data Deletion"));
    assert.equal(studioRes.status, 200);
    const studioHtml = await studioRes.text();
    assert.ok(studioHtml.includes("Upload Materi Iklan"));
    assert.ok(studioHtml.includes("targetPageId"));
    assert.ok(studioHtml.includes("targetAdAccountId"));
    assert.ok(studioHtml.includes("metaAdStatus"));
    assert.ok(studioHtml.includes("odaxObjective"));
    assert.ok(studioHtml.includes("dcoEnabled"));
    assert.ok(studioHtml.includes("liveCampaignsTable"));
    assert.ok(studioHtml.includes("adFormat"));
    assert.ok(studioHtml.includes("spendCapBanner"));
    assert.ok(studioHtml.includes("breakdownTableWrap"));

    assert.equal(csvGoogleRes.status, 200);
    assert.ok((csvGoogleRes.headers.get("content-type") || "").includes("text/csv"));
    assert.ok((await csvGoogleRes.text()).includes('"Campaign","Campaign Type"'));
    assert.equal(csvTikTokRes.status, 200);
    assert.ok((await csvTikTokRes.text()).includes('"Campaign Name","Campaign Objective"'));

    // Parse inline script in /ads-studio to verify zero client JS syntax errors
    const scriptMatch = studioHtml.match(/<script>([\s\S]*?)<\/script>/);
    assert.ok(scriptMatch && scriptMatch[1], "/ads-studio must contain inline <script>");
    new Function(scriptMatch[1]);

    assert.equal(connectMetaRes.status, 200);
    const connectMetaHtml = await connectMetaRes.text();
    assert.ok(connectMetaHtml.includes("Hubungkan API Meta"));
    assert.equal(qrRes.status, 200);
    assert.ok((qrRes.headers.get("content-type") || "").includes("image/svg+xml"));
    assert.ok((await qrRes.text()).includes("<svg"));
    assert.equal(campRes.status, 200);
    assert.equal(metaRes.status, 200);
    const metaBody = await metaRes.json();
    assert.equal(metaBody.ok, true);
    assert.equal(metaBody.graphVersion, "v25.0");

    // Verify unauthorized POST is blocked with 401
    const unauth = await fetch(`${base}/api/conversions/capi`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    assert.equal(unauth.status, 401);

    // Verify Streamable HTTP MCP Server initialize & tools/list (8 tools in v7.0.0)
    const mcpInit = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer sec_test_token_99" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
    });
    assert.equal(mcpInit.status, 200);
    const mcpInitBody = await mcpInit.json();
    assert.equal(mcpInitBody.result.serverInfo.version, "7.0.0");

    const mcpTools = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer sec_test_token_99" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }),
    });
    const mcpToolsBody = await mcpTools.json();
    assert.equal(mcpToolsBody.result.tools.length, 8);

    const [robRes, llmsRes, smRes, homeRes] = await Promise.all([
      fetch(`${base}/robots.txt`),
      fetch(`${base}/llms.txt`),
      fetch(`${base}/sitemap.xml`),
      fetch(`${base}/`),
    ]);
    assert.equal(robRes.status, 200);
    assert.equal(llmsRes.status, 200);
    assert.equal(smRes.status, 200);

    const homeHtml = await homeRes.text();
    const selfSeo = analyzeHtmlSeo(homeHtml, "https://seo-ads-autopilot-production.up.railway.app", 50, {
      hasRobotsTxt: true,
      robotsTxtBody: await robRes.text(),
      hasSitemapXml: true,
      hasLlmsTxt: true,
    });
    assert.equal(selfSeo.seoScore, 100, `Self SEO score must be 100, got ${selfSeo.seoScore}: ${selfSeo.issues.join("; ")}`);

    // Verify Pro Ads endpoints over HTTP (policy-scan, unit-economics, multichannel-pack, rules)
    const authHeaders = { "Content-Type": "application/json", Authorization: "Bearer sec_test_token_99" };
    const [polRes, econRes, packRes, rulesPostRes] = await Promise.all([
      fetch(`${base}/api/ads/pro/policy-scan`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          headline: "AKUN AI GRATIS SEKARANG!!!",
          primaryText: "Apakah kamu bangkrut? Jaminan 100% untung cek https://muse.deepocean.studio!!!",
        }),
      }),
      fetch(`${base}/api/ads/pro/unit-economics`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ aovIdr: 150000, cogsIdr: 45000, dailyBudgetIdr: 300000 }),
      }),
      fetch(`${base}/api/ads/pro/multichannel-pack`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ brandDomain: "daftarmitra.co" }),
      }),
      fetch(`${base}/api/ads/pro/rules`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ minRoas: 1.5, scaleRoas: 3.1, maxZeroConvSpend: 20 }),
      }),
    ]);
    assert.equal(polRes.status, 200);
    const polBody = await polRes.json();
    assert.equal(polBody.compliant, false);
    assert.equal(polBody.riskLevel, "HIGH");
    assert.equal(econRes.status, 200);
    const econBody = await econRes.json();
    assert.ok(econBody.unitEconomics.breakEvenRoas > 1.2);
    assert.equal(packRes.status, 200);
    const packBody = await packRes.json();
    assert.equal(packBody.googlePmaxAssetGroup.shortHeadlines.length, 15);
    assert.equal(rulesPostRes.status, 200);
    const rulesGetRes = await fetch(`${base}/api/ads/pro/rules`);
    const rulesGetBody = await rulesGetRes.json();
    assert.equal(rulesGetBody.rules.scaleRoas, 3.1);

    const capiRes = await fetch(`${base}/api/conversions/capi`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        eventName: "Purchase",
        orderId: "ORD-991",
        email: "Buyer@Example.com",
        value: 450000,
        testEventCode: "TEST991",
      }),
    });
    assert.equal(capiRes.status, 200);
    const capiBody = await capiRes.json();
    assert.equal(capiBody.ok, true);
    assert.ok(capiBody.eventId.length === 32);
    assert.ok(capiBody.emqFieldsHashed.includes("em"));
    assert.equal(capiBody.capiPayload.test_event_code, "TEST991");
  } finally {
    scheduler.stop();
    await store.close();
    server.close();
  }
});

test("proAdsEngine validates policy compliance, unit economics, and multi-channel PMax/DCO/TikTok packs", () => {
  const safe = scanAdPolicyCompliance({
    headline: "Akun AI Aktif 15 Detik",
    primaryText: "Akses ChatGPT dan Canva praktis untuk tim kreatif dengan QRIS lokal.",
  });
  assert.equal(safe.compliant, true);
  assert.equal(safe.score, 100);

  const risky = scanAdPolicyCompliance({
    headline: "HEADLINE PANJANG SEKALI LEBIH DARI EMPAT PULUH KARAKTER YA!!!",
    primaryText: "Apakah anda miskin dan utang menumpuk? Pasti untung cek https://spam.example.com",
  });
  assert.equal(risky.compliant, false);
  assert.ok(risky.safeRewrite.headline.length <= 40);
  assert.equal(/https?:\/\//.test(risky.safeRewrite.primaryText), false);

  const ec = calculateUnitEconomics({ aovIdr: 200000, cogsIdr: 50000, gatewayFeePct: 0, dailyBudgetIdr: 400000 });
  assert.equal(ec.unitEconomics.grossProfitPerOrderIdr, 150000);
  assert.equal(ec.unitEconomics.breakEvenRoas, 1.33);

  const pack = generateMultiChannelAdPack({ brandDomain: "muse.deepocean.studio" });
  assert.equal(pack.metaDcoVariants.primaryTexts.length, 5);
  assert.equal(pack.googlePmaxAssetGroup.shortHeadlines.length, 15);
  assert.ok(pack.googlePmaxAssetGroup.shortHeadlines.every((h) => h.length <= 30));
  assert.equal(pack.tiktokSparkPack.ugcScripts.length, 3);
});
