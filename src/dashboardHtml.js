export function renderDashboardHtml(config) {
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Cloud SEO, Social &amp; Paid Ads Autopilot Hub 2026</title>
  <meta name="description" content="Platform cloud otomatis 24/7 untuk audit SEO/GEO, penjadwalan konten sosial media, dan optimasi ROAS iklan di Railway." />
  <link rel="canonical" href="${config.selfPublicUrl}" />
  <meta property="og:title" content="Cloud SEO, Social &amp; Paid Ads Autopilot Hub 2026" />
  <meta property="og:description" content="100% Cloud Automation Control Plane untuk muse.deepocean.studio &amp; daftarmitra.co." />
  <meta property="og:image" content="${config.selfPublicUrl}/og-banner.svg" />
  <script type="application/ld+json">{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Bagaimana cara kerja otomasi SEO dan Paid Ads di Cloud Autopilot?","acceptedAnswer":{"@type":"Answer","text":"Sistem mengaudit SEO & 12 AI crawler setiap 05:30 WIB, mempublikasikan 8 pilar konten sosial tanpa penalti link, dan menjaga ROAS iklan dengan cooldown scaling 24 jam."}}]}</script>
  <style>
    :root {
      --bg: #080b11;
      --card: #101622;
      --border: #1e293b;
      --text: #e2e8f0;
      --muted: #94a3b8;
      --accent: #10b981;
      --cyan: #06b6d4;
      --warn: #f59e0b;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.55;
      padding: 28px 20px 60px;
    }
    .wrap { max-width: 1180px; margin: 0 auto; }
    header {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
      gap: 16px; padding-bottom: 22px; border-bottom: 1px solid var(--border); margin-bottom: 24px;
    }
    .badge {
      display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 12px;
      font-weight: 600; background: rgba(16,185,129,0.14); color: var(--accent); border: 1px solid rgba(16,185,129,0.35);
    }
    h1 { font-size: 24px; font-weight: 700; letter-spacing: -0.02em; margin-top: 6px; }
    .sub { color: var(--muted); font-size: 14px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; margin-bottom: 24px; }
    .card {
      background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 18px;
    }
    .card h3 { font-size: 15px; margin-bottom: 8px; color: #f8fafc; }
    .card p { font-size: 13px; color: var(--muted); margin-bottom: 12px; }
    a.link {
      color: var(--cyan); text-decoration: none; font-size: 13px; font-weight: 600;
    }
    a.link:hover { text-decoration: underline; }
    .actions { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 16px; margin-bottom: 24px; }
    input, textarea {
      width: 100%; background: #0b0f18; border: 1px solid var(--border); color: var(--text);
      padding: 9px 12px; border-radius: 8px; font-size: 13px; margin-bottom: 10px;
    }
    button {
      background: var(--accent); color: #04130d; font-weight: 700; border: none;
      padding: 9px 16px; border-radius: 8px; cursor: pointer; font-size: 13px;
    }
    button:hover { opacity: 0.92; }
    pre {
      background: #06090f; border: 1px solid var(--border); border-radius: 8px;
      padding: 12px; font-size: 12px; color: #cbd5e1; overflow-x: auto; max-height: 300px; margin-top: 12px;
    }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { text-align: left; padding: 9px 10px; border-bottom: 1px solid var(--border); }
    th { color: var(--muted); font-weight: 600; }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <span class="badge">100% RAILWAY CLOUD • 10-SERVICE API MESH • CLAUDE OPUS 4.6</span>
        <h1>SEO, Social Media &amp; Paid Ads Autopilot Hub (v3.0)</h1>
        <p class="sub">Timezone: ${config.cronTimezone} • Active Brands: ${config.brands.map((b) => b.domain).join(" + ")}</p>
      </div>
      <div>
        <button onclick="refreshStatus()">Refresh Live Cluster</button>
      </div>
    </header>

    <div class="grid">
      <div class="card">
        <h3>1. n8n Cloud Orchestrator</h3>
        <p>Engine workflow utama + PostgreSQL persistent storage untuk seluruh cron SEO, konten sosial, dan guardrail iklan.</p>
        <a class="link" href="${config.n8nPublicUrl}" target="_blank" rel="noopener">Buka n8n Dashboard &rarr;</a>
      </div>
      <div class="card">
        <h3>2. AdClaw Multi-Agent AI</h3>
        <p>Verified Railway AI Marketing Team (130+ skill SEO, copy iklan, strategi sosial, &amp; analitik multi-channel).</p>
        <a class="link" href="${config.adclawPublicUrl}" target="_blank" rel="noopener">Buka AdClaw Console &rarr;</a>
      </div>
      <div class="card">
        <h3>3. SerpBear Rank Tracker</h3>
        <p>Pelacak ranking keyword Google harian otomatis + integrasi Google Search Console &amp; REST API.</p>
        <a class="link" href="${config.serpbearPublicUrl}" target="_blank" rel="noopener">Buka SerpBear SEO &rarr;</a>
      </div>
      <div class="card">
        <h3>4. OpenSERP Live Search API</h3>
        <p>Multi-engine SERP scraper (Google, Bing, DuckDuckGo) tanpa biaya per-query untuk riset keyword otomatis.</p>
        <a class="link" href="${config.openserpPublicUrl}/mega/engines" target="_blank" rel="noopener">Buka OpenSERP Engines &rarr;</a>
      </div>
    </div>

    <div class="actions">
      <div class="card">
        <h3>Jalankan Live Technical SEO + SERP Audit</h3>
        <p>Audit HTML meta/canonical/OG/JSON-LD + cek posisi keyword via OpenSERP &amp; kirim ke Postgres + n8n.</p>
        <input id="seoUrl" value="${config.targetDomain}" placeholder="https://domain-anda.com" />
        <input id="seoKw" value="${config.primaryKeywords[0] || "digital marketing indonesia"}" placeholder="Target keyword utama" />
        <button onclick="runSeo()">Audit SEO &amp; Keyword Sekarang</button>
        <pre id="seoOut">Klik tombol di atas untuk menjalankan audit cloud secara langsung.</pre>
      </div>

      <div class="card">
        <h3>Evaluasi Otomatis Paid Ads ROAS &amp; CPA Guardrail</h3>
        <p>Uji mesin aturan otomatis: Pause AdSet boncos, Refresh kreatif jenuh (CTR rendah), atau Scale +15% pemenang.</p>
        <button onclick="runAdsDemo()">Evaluasi Sample / Live Meta Ads</button>
        <button style="background:#06b6d4;margin-left:8px" onclick="runSocialSlot()">Trigger Slot Konten Sosial</button>
        <pre id="adsOut">Siap mengevaluasi metrik kampanye iklan secara real-time.</pre>
      </div>
    </div>

    <div class="card" style="margin-bottom:24px">
      <h3>1-Click Auto-Import 8 Cloud Workflows ke n8n (Draft Aman)</h3>
      <p>Masukkan n8n API Key dari dashboard n8n Anda (Settings &rarr; n8n API) untuk mengimpor seluruh 8 workflow tervalidasi (Claude Opus 4.6) secara otomatis.</p>
      <input id="n8nKey" type="password" placeholder="Tempel n8n API Key (opsional bila N8N_API_KEY sudah diset di Railway)" />
      <button onclick="bootstrapN8n()">Import 8 Workflow ke Railway n8n</button>
      <pre id="bootOut">8 workflow siap di folder 01-seo-automation s/d 04-analytics-feedback-loop.</pre>
    </div>

    <div class="card">
      <h2 style="font-size:16px;margin-bottom:8px">Bagaimana Cara Kerja Jadwal Cron Cloud Otomatis (${config.cronTimezone})?</h2>
      <pre id="clusterOut">Memuat status live cluster...</pre>
    </div>
  </div>

  <script>
    async function refreshStatus() {
      const res = await fetch('/api/status');
      const data = await res.json();
      document.getElementById('clusterOut').textContent = JSON.stringify(data, null, 2);
    }
    async function runSeo() {
      document.getElementById('seoOut').textContent = 'Menjalankan audit SEO & OpenSERP...';
      const res = await fetch('/api/seo/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetUrl: document.getElementById('seoUrl').value,
          keyword: document.getElementById('seoKw').value
        })
      });
      document.getElementById('seoOut').textContent = JSON.stringify(await res.json(), null, 2);
      refreshStatus();
    }
    async function runAdsDemo() {
      document.getElementById('adsOut').textContent = 'Mengevaluasi kampanye iklan...';
      const res = await fetch('/api/ads/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaigns: [
            { adsetId: 'adset_winner_01', name: 'ID - Retargeting Warm Leads', spend: 42, ctr: 2.4, frequency: 1.8, conversions: 9, roas: 3.6 },
            { adsetId: 'adset_bleed_02', name: 'ID - Broad Cold Interest A', spend: 24, ctr: 0.65, frequency: 1.4, conversions: 0, roas: 0 },
            { adsetId: 'adset_fatigue_03', name: 'ID - Lookalike 1% Carousel', spend: 19, ctr: 0.72, frequency: 3.8, conversions: 2, roas: 1.65 }
          ]
        })
      });
      document.getElementById('adsOut').textContent = JSON.stringify(await res.json(), null, 2);
      refreshStatus();
    }
    async function runSocialSlot() {
      document.getElementById('adsOut').textContent = 'Menyiapkan brief konten sosial...';
      const res = await fetch('/api/social/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slotIndex: 0 })
      });
      document.getElementById('adsOut').textContent = JSON.stringify(await res.json(), null, 2);
      refreshStatus();
    }
    async function bootstrapN8n() {
      document.getElementById('bootOut').textContent = 'Mengimpor 8 workflow ke Railway n8n...';
      const res = await fetch('/api/n8n/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: document.getElementById('n8nKey').value })
      });
      document.getElementById('bootOut').textContent = JSON.stringify(await res.json(), null, 2);
    }
    refreshStatus();
  </script>
</body>
</html>`;
}
