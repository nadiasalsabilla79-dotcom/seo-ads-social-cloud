export function renderDashboardHtml(config) {
  const umamiUrl = config.umamiPublicUrl || "https://umami-production-88859f12.up.railway.app";
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Cloud SEO, Social &amp; Paid Ads Autopilot Hub 2026</title>
  <meta name="description" content="Platform cloud otomatis 24/7 untuk audit SEO/GEO, penjadwalan konten sosial media, dan optimasi ROAS iklan di Railway." />
  <link rel="canonical" href="${config.selfPublicUrl}" />
  <meta property="og:title" content="Cloud SEO, Social &amp; Paid Ads Autopilot Hub 2026" />
  <meta property="og:description" content="100% Cloud 10-Service Enterprise Mesh untuk muse.deepocean.studio &amp; daftarmitra.co." />
  <meta property="og:image" content="${config.selfPublicUrl}/og-banner.svg" />
  <script type="application/ld+json">{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Bagaimana cara kerja otomasi SEO dan Paid Ads di Cloud Autopilot?","acceptedAnswer":{"@type":"Answer","text":"Sistem mengaudit SEO, Browserless SPA DOM, Crawl4AI kompetitor, dan 12 AI crawler setiap hari, menyuplai ranking ke SerpBear, menjalankan 8 pilar konten sosial tanpa penalti link, serta menjaga ROAS iklan dengan cooldown scaling 24 jam."}}]}</script>
  <style>
    :root {
      --bg: #070a10;
      --card: #0f1521;
      --border: #1e293b;
      --text: #e2e8f0;
      --muted: #94a3b8;
      --accent: #10b981;
      --cyan: #06b6d4;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg); color: var(--text); line-height: 1.55; padding: 28px 20px 60px;
    }
    .wrap { max-width: 1220px; margin: 0 auto; }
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
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(225px, 1fr)); gap: 14px; margin-bottom: 24px; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 16px; }
    .card h3 { font-size: 14px; margin-bottom: 6px; color: #f8fafc; }
    .card p { font-size: 12.5px; color: var(--muted); margin-bottom: 10px; }
    a.link { color: var(--cyan); text-decoration: none; font-size: 12.5px; font-weight: 600; }
    a.link:hover { text-decoration: underline; }
    .actions { display: grid; grid-template-columns: repeat(auto-fit, minmax(360px, 1fr)); gap: 16px; margin-bottom: 24px; }
    input, select {
      width: 100%; background: #0a0e17; border: 1px solid var(--border); color: var(--text);
      padding: 9px 12px; border-radius: 8px; font-size: 13px; margin-bottom: 10px;
    }
    button {
      background: var(--accent); color: #04130d; font-weight: 700; border: none;
      padding: 9px 15px; border-radius: 8px; cursor: pointer; font-size: 13px;
    }
    button:hover { opacity: 0.92; }
    pre {
      background: #05080e; border: 1px solid var(--border); border-radius: 8px;
      padding: 12px; font-size: 12px; color: #cbd5e1; overflow-x: auto; max-height: 320px; margin-top: 12px;
    }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <span class="badge">v7.0 COMPLETE ENTERPRISE • 15-SERVICE RAILWAY CLOUD MESH • ALL 200 VERIFIED</span>
        <h1>SEO, Social Media &amp; Paid Ads Command Center</h1>
        <p class="sub">Active Portfolio: ${config.brands.map((b) => b.domain).join(" • ")} (${config.cronTimezone})</p>
      </div>
      <div style="min-width:280px">
        <a href="/ads-studio" style="display:block;text-align:center;background:#10b981;color:#04130d;font-weight:800;padding:10px 14px;border-radius:8px;text-decoration:none;margin-bottom:8px;font-size:13.5px">UPLOAD &amp; TAYANGKAN IKLAN (/ads-studio) &rarr;</a>
        <a href="/connect-meta" style="display:block;text-align:center;background:#0ea5e9;color:#02131d;font-weight:800;padding:9px 14px;border-radius:8px;text-decoration:none;margin-bottom:8px;font-size:13px">HUBUNGKAN API META (/connect-meta) &rarr;</a>
        <input id="apiTok" type="password" placeholder="AUTOPILOT_API_TOKEN (untuk tombol aksi POST)" onchange="saveTok()" style="margin-bottom:6px" />
        <button onclick="refreshStatus()" style="width:100%">Refresh 15-Service Mesh</button>
      </div>
    </header>

    <div class="grid">
      <div class="card">
        <h3>1. n8n Orchestrator</h3>
        <p>15 workflow terpasang (4 aktif 24/7 + 11 Claude Opus 4.6 &amp; Meta Graph v25.0).</p>
        <a class="link" href="${config.n8nPublicUrl}" target="_blank" rel="noopener">Buka n8n &rarr;</a>
      </div>
      <div class="card">
        <h3>2. AdClaw AI Team</h3>
        <p>111 marketing/SEO/ads skills + terhubung ke MCP Autopilot &amp; cron aktif.</p>
        <a class="link" href="${config.adclawPublicUrl}" target="_blank" rel="noopener">Buka AdClaw &rarr;</a>
      </div>
      <div class="card">
        <h3>3. SerpBear SEO</h3>
        <p>14 keyword ID untuk muse.deepocean.studio &amp; daftarmitra.co via Self-Hosted SERP Bridge.</p>
        <a class="link" href="${config.serpbearPublicUrl}" target="_blank" rel="noopener">Buka SerpBear &rarr;</a>
      </div>
      <div class="card">
        <h3>4. Umami Analytics</h3>
        <p>First-party UTM &amp; web analytics bebas AdBlock untuk kedua domain bisnis.</p>
        <a class="link" href="${umamiUrl}" target="_blank" rel="noopener">Buka Umami &rarr;</a>
      </div>
      <div class="card">
        <h3>5. Browserless + Crawl4AI</h3>
        <p>Headless Chromium SPA DOM parity + ekstraktor Markdown kompetitor #1.</p>
        <a class="link" href="https://crawl4ai-production-295e66a1.up.railway.app/health" target="_blank" rel="noopener">Cek Crawl4AI &rarr;</a>
      </div>
      <div class="card">
        <h3>6. SearXNG + OpenSERP</h3>
        <p>Dual-SERP mesin pencari privat 70+ engine + detektor iklan kompetitor aktif.</p>
        <a class="link" href="${config.openserpPublicUrl}/mega/engines" target="_blank" rel="noopener">Cek OpenSERP &rarr;</a>
      </div>
      <div class="card">
        <h3>7. MinIO S3 Media CDN</h3>
        <p>Public HTTPS S3 Bucket untuk aset gambar/video Instagram Graph &amp; TikTok API.</p>
        <a class="link" href="https://console-production-0c14b9b5.up.railway.app" target="_blank" rel="noopener">Buka MinIO Console &rarr;</a>
      </div>
      <div class="card">
        <h3>8. Shlink + Uptime Kuma + Redis</h3>
        <p>REST API Shortlink &amp; QR Code otomatis + Redis Cache + Uptime Monitor 24/7.</p>
        <a class="link" href="https://uptime-kuma-production-2e09c63c.up.railway.app" target="_blank" rel="noopener">Buka Uptime Kuma &rarr;</a>
      </div>
    </div>

    <div class="actions">
      <div class="card">
        <h3>Audit SEO, SPA DOM, Crawl4AI &amp; Dual-SERP</h3>
        <p>Pilih brand atau jalankan audit serentak untuk kedua domain asli Anda.</p>
        <select id="seoUrl">
          <option value="https://muse.deepocean.studio">https://muse.deepocean.studio (DeepOcean Muse)</option>
          <option value="https://daftarmitra.co">https://daftarmitra.co (DaftarMitra ID)</option>
        </select>
        <input id="seoKw" value="beli akun chatgpt plus qris" placeholder="Keyword target Indonesia" />
        <button onclick="runSeo()">Audit 1 Brand</button>
        <button style="background:#06b6d4;margin-left:8px" onclick="runSeoAll()">Audit Kedua Domain Sekaligus</button>
        <pre id="seoOut">Siap menjalankan audit penuh lintas 10 service.</pre>
      </div>

      <div class="card">
        <h3>Paid Ads 24h Guardrail &amp; Social 8-Pillar</h3>
        <p>Uji guardrail ROAS/CPA (kunci cooldown 24 jam) atau kirim brief konten 2-slide + UTM.</p>
        <button onclick="runAdsDemo()">Evaluasi Paid Ads ROAS</button>
        <button style="background:#06b6d4;margin-left:8px" onclick="runSocialSlot()">Dispatch Konten Sosial</button>
        <pre id="adsOut">Dilindungi kunci scaling 24 jam &amp; deduplikasi 25 post terakhir.</pre>
      </div>
    </div>

    <div class="card">
      <h2 style="font-size:16px;margin-bottom:8px">Bagaimana Status Live 10-Service Mesh &amp; Jadwal Cron (${config.cronTimezone})?</h2>
      <pre id="clusterOut">Memuat telemetri live cluster...</pre>
    </div>
  </div>

  <script>
    const saved = sessionStorage.getItem('ap_tok') || '';
    if (saved) document.getElementById('apiTok').value = saved;
    function saveTok() { sessionStorage.setItem('ap_tok', document.getElementById('apiTok').value.trim()); }
    function authHdr() {
      const t = document.getElementById('apiTok').value.trim();
      const h = { 'Content-Type': 'application/json' };
      if (t) h['Authorization'] = 'Bearer ' + t;
      return h;
    }
    async function refreshStatus() {
      const res = await fetch('/api/status');
      document.getElementById('clusterOut').textContent = JSON.stringify(await res.json(), null, 2);
    }
    async function runSeo() {
      document.getElementById('seoOut').textContent = 'Menjalankan audit SEO + Browserless + Crawl4AI...';
      const res = await fetch('/api/seo/audit', {
        method: 'POST', headers: authHdr(),
        body: JSON.stringify({ targetUrl: document.getElementById('seoUrl').value, keyword: document.getElementById('seoKw').value })
      });
      document.getElementById('seoOut').textContent = JSON.stringify(await res.json(), null, 2);
      refreshStatus();
    }
    async function runSeoAll() {
      document.getElementById('seoOut').textContent = 'Mengaudit muse.deepocean.studio & daftarmitra.co...';
      const res = await fetch('/api/seo/audit-all', { method: 'POST', headers: authHdr(), body: '{}' });
      document.getElementById('seoOut').textContent = JSON.stringify(await res.json(), null, 2);
      refreshStatus();
    }
    async function runAdsDemo() {
      document.getElementById('adsOut').textContent = 'Mengevaluasi kampanye iklan...';
      const res = await fetch('/api/ads/optimize', {
        method: 'POST', headers: authHdr(),
        body: JSON.stringify({
          campaigns: [
            { adsetId: 'muse_qris_01', name: 'Muse - AI Tools QRIS Retargeting', archetype: 'AI_AGENT_NEURAL', spend: 44, ctr: 2.6, frequency: 1.7, thumbstopPct: 35, holdRatePct: 18, conversions: 11, roas: 3.7 },
            { adsetId: 'mitra_driver_02', name: 'DaftarMitra - Broad Ojol ID', archetype: 'WEB_SAAS_FRONTEND', spend: 21, ctr: 0.68, frequency: 1.4, thumbstopPct: 21, holdRatePct: 12, conversions: 0, roas: 0 }
          ]
        })
      });
      document.getElementById('adsOut').textContent = JSON.stringify(await res.json(), null, 2);
      refreshStatus();
    }
    async function runSocialSlot() {
      document.getElementById('adsOut').textContent = 'Menyiapkan brief konten sosial...';
      const res = await fetch('/api/social/dispatch', { method: 'POST', headers: authHdr(), body: JSON.stringify({ slotIndex: 0 }) });
      document.getElementById('adsOut').textContent = JSON.stringify(await res.json(), null, 2);
      refreshStatus();
    }
    refreshStatus();
  </script>
</body>
</html>`;
}
