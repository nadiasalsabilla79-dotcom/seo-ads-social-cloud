export function renderConnectMetaHtml(config, studioToken = "") {
  const callbackUrl = `${config.selfPublicUrl}/auth/meta/callback`;
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Hubungkan API Meta (Facebook, IG &amp; Ads Manager v25.0) — Cloud Autopilot</title>
  <style>
    :root {
      --bg: #070a10;
      --card: #0f1522;
      --border: #1e293b;
      --text: #f1f5f9;
      --muted: #94a3b8;
      --accent: #10b981;
      --cyan: #0ea5e9;
      --warn: #f59e0b;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg); color: var(--text); line-height: 1.55; padding: 28px 20px 70px;
    }
    .wrap { max-width: 1060px; margin: 0 auto; }
    header {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
      gap: 16px; padding-bottom: 20px; border-bottom: 1px solid var(--border); margin-bottom: 24px;
    }
    .badge {
      display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 700;
      background: rgba(14,165,233,0.16); color: #38bdf8; border: 1px solid rgba(14,165,233,0.35);
    }
    h1 { font-size: 24px; margin-top: 6px; }
    .sub { color: var(--muted); font-size: 13.5px; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 22px; margin-bottom: 20px; }
    .card h2 { font-size: 17px; margin-bottom: 10px; }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    @media (max-width: 820px) { .grid2 { grid-template-columns: 1fr; } }
    label { display: block; font-size: 12.5px; font-weight: 600; color: var(--muted); margin-bottom: 5px; }
    input, select {
      width: 100%; background: #090d16; border: 1px solid var(--border); color: var(--text);
      padding: 10px 12px; border-radius: 8px; font-size: 13.5px; margin-bottom: 14px;
    }
    .btn {
      background: var(--accent); color: #03150e; font-weight: 700; border: none;
      padding: 11px 18px; border-radius: 9px; cursor: pointer; font-size: 14px;
    }
    .btn-cyan {
      background: var(--cyan); color: #02131d; font-weight: 700; border: none;
      padding: 11px 18px; border-radius: 9px; cursor: pointer; font-size: 14px;
    }
    .btn-sec {
      background: #1e293b; color: var(--text); font-weight: 600; border: 1px solid #334155;
      padding: 8px 13px; border-radius: 8px; cursor: pointer; font-size: 12.5px; text-decoration: none;
      display: inline-block;
    }
    .pill {
      display: inline-block; background: #090d16; border: 1px solid #334155; color: #cbd5e1;
      padding: 2px 8px; border-radius: 6px; font-size: 11.5px; font-family: monospace; margin: 2px 4px 2px 0;
    }
    .banner {
      padding: 12px 16px; border-radius: 10px; margin-bottom: 18px; font-size: 13.5px; display: none;
    }
    .banner.ok { background: rgba(16,185,129,0.14); border: 1px solid rgba(16,185,129,0.4); color: #6ee7b7; }
    .banner.err { background: rgba(239,68,68,0.14); border: 1px solid rgba(239,68,68,0.4); color: #fca5a5; }
    pre {
      background: #05080f; border: 1px solid var(--border); border-radius: 8px;
      padding: 12px; font-size: 12px; overflow-x: auto; margin-top: 14px; color: #cbd5e1; max-height: 280px;
    }
    a.ext { color: #38bdf8; text-decoration: none; font-weight: 600; }
    a.ext:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <span class="badge">WIZARD KONEKSI META API v25.0 • FACEBOOK + IG + ADS MANAGER + CAPI + N8N</span>
        <h1>Hubungkan API Meta</h1>
        <p class="sub">1-Klik Deteksi Otomatis Facebook Page, IG Business, Ad Account &amp; Pixel — langsung sinkron ke Cloud Postgres &amp; n8n.</p>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <a href="/ads-studio" class="btn-sec">&larr; Kembali ke Ad Studio</a>
        <a href="/" class="btn-sec">Command Center</a>
      </div>
    </header>

    <div id="oauthBanner" class="banner"></div>

    <div class="card" style="border-color:#1e3a5f">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
        <div>
          <h2 style="margin-bottom:4px">Status Koneksi Live ke graph.facebook.com/v25.0</h2>
          <p class="sub" id="statusLine">Memeriksa status live...</p>
        </div>
        <button class="btn-sec" onclick="refreshStatus()">Cek Ulang Status Live</button>
      </div>
      <pre id="statusRaw" style="display:none"></pre>
    </div>

    <div class="card">
      <h2>Metode 1 (Tercepat — Cukup 1 Token <code>EAA...</code>, Semua ID Terdeteksi Otomatis)</h2>
      <p class="sub" style="margin-bottom:12px">
        Ambil Token Akses Anda dari salah satu tautan resmi Meta di bawah ini:
      </p>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:12px">
        <a class="btn-sec" href="https://developers.facebook.com/tools/explorer/" target="_blank" rel="noopener">Buka Meta Graph API Explorer &rarr;</a>
        <a class="btn-sec" href="https://business.facebook.com/latest/settings/system_users" target="_blank" rel="noopener">Buka Meta Business System Users (Token Permanen) &rarr;</a>
      </div>
      <div style="margin-bottom:14px">
        <span style="font-size:12px;color:var(--muted)">Permission yang dicentang saat generate token:</span><br/>
        <span class="pill">pages_show_list</span>
        <span class="pill">pages_read_engagement</span>
        <span class="pill">pages_manage_posts</span>
        <span class="pill">publish_video</span>
        <span class="pill">ads_management</span>
        <span class="pill">ads_read</span>
        <span class="pill">instagram_basic</span>
        <span class="pill">instagram_content_publish</span>
      </div>

      <label>Tempel Meta Access Token (EAA...)</label>
      <input id="metaToken" type="password" placeholder="EAA..." />

      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px">
        <button class="btn-cyan" onclick="discoverAssets()">1. Deteksi Otomatis Page, IG, Ad Account &amp; Pixel</button>
      </div>

      <div id="assetPicker" style="padding:14px;background:#090d16;border:1px solid var(--border);border-radius:10px;margin-bottom:14px">
        <div class="grid2">
          <div>
            <label>Pilih Facebook Page (Otomatis dari /me/accounts)</label>
            <select id="pageSelect" onchange="onPageSelectChange()">
              <option value="">-- Otomatis terisi setelah deteksi --</option>
            </select>
            <label>Atau Edit Manual Facebook Page ID</label>
            <input id="metaPageId" placeholder="Contoh: 118446843345930" />
          </div>
          <div>
            <label>Pilih Meta Ad Account (Otomatis dari /me/adaccounts)</label>
            <select id="acctSelect" onchange="onAcctSelectChange()">
              <option value="">-- Otomatis terisi setelah deteksi --</option>
            </select>
            <label>Atau Edit Manual Ad Account ID (act_...)</label>
            <input id="metaAdAccountId" placeholder="Contoh: act_1234567890" />
          </div>
          <div>
            <label>Instagram Business User ID (Otomatis terhubung ke Page)</label>
            <input id="metaIgUserId" placeholder="Opsional: 178414..." />
          </div>
          <div>
            <label>Meta Pixel ID (Untuk Server-Side CAPI)</label>
            <input id="metaPixelId" placeholder="Opsional: 9876543210" />
          </div>
        </div>
        <input id="metaPageToken" type="hidden" />
        <button class="btn" onclick="saveAndConnect()">2. Simpan &amp; Hubungkan Permanen ke Cloud + n8n</button>
      </div>

      <pre id="method1Out" style="display:none"></pre>
    </div>

    <div class="card">
      <h2>Metode 2 (Login OAuth Resmi via Dialog Facebook)</h2>
      <p class="sub" style="margin-bottom:12px">
        Ingin login pop-up langsung dengan akun Facebook tanpa copy-paste token? Masukkan <b>App ID</b> &amp; <b>App Secret</b> dari
        <a class="ext" href="https://developers.facebook.com/apps/" target="_blank" rel="noopener">Meta for Developers &rarr;</a>,
        lalu tambahkan Redirect URI berikut ke <b>Facebook Login &rarr; Settings &rarr; Valid OAuth Redirect URIs</b>:
      </p>
      <div style="background:#05080f;border:1px solid #334155;padding:10px 12px;border-radius:8px;font-family:monospace;font-size:12.5px;margin-bottom:14px;word-break:break-all">
        ${callbackUrl}
      </div>
      <div class="grid2">
        <div>
          <label>Meta App ID</label>
          <input id="oauthAppId" placeholder="Contoh: 123456789012345" />
        </div>
        <div>
          <label>Meta App Secret</label>
          <input id="oauthAppSecret" type="password" placeholder="App Secret dari Meta App Dashboard" />
        </div>
      </div>
      <button class="btn-cyan" onclick="startMetaOAuth()">Login dengan Facebook OAuth (v25.0)</button>
      <pre id="oauthOut" style="display:none"></pre>
    </div>
  </div>

  <script>
    const STUDIO_TOKEN = ${JSON.stringify(studioToken)};
    let discoveredPages = [];
    let discoveredAccts = [];

    function checkQueryBanner() {
      const params = new URLSearchParams(window.location.search);
      const b = document.getElementById('oauthBanner');
      if (params.get('connected') === '1') {
        b.className = 'banner ok';
        b.style.display = 'block';
        b.textContent = 'Login OAuth Facebook berhasil! Token jangka panjang + aset Page/AdAccount sudah tersimpan permanen di Cloud Postgres & disinkronkan ke n8n.';
      } else if (params.get('oauth_error')) {
        b.className = 'banner err';
        b.style.display = 'block';
        b.textContent = 'OAuth Error: ' + params.get('oauth_error');
      }
    }

    async function refreshStatus() {
      try {
        const res = await fetch('/api/meta/status');
        const m = await res.json();
        const el = document.getElementById('statusLine');
        if (m.connected) {
          const idName = m.checks?.identity?.name || m.checks?.identity?.id || 'Verified';
          const pageInfo = m.pageId ? (' • Page: ' + m.pageId + (m.checks?.page?.name ? ' (' + m.checks.page.name + ')' : '')) : '';
          const acctInfo = m.adAccountId ? (' • Ads: ' + m.adAccountId) : '';
          el.innerHTML = '<span style="color:#10b981;font-weight:700">TERHUBUNG LIVE (200 OK)</span> — Akun: ' + idName + pageInfo + acctInfo;
        } else {
          el.innerHTML = '<span style="color:#f59e0b;font-weight:700">BELUM TERHUBUNG KE AKUN META</span> — Tempel 1 Token Meta di Metode 1 atau gunakan Facebook OAuth di Metode 2.';
        }
        if (m.pageId && !document.getElementById('metaPageId').value) document.getElementById('metaPageId').value = m.pageId;
        if (m.adAccountId && !document.getElementById('metaAdAccountId').value) document.getElementById('metaAdAccountId').value = m.adAccountId;
        if (m.igUserId && !document.getElementById('metaIgUserId').value) document.getElementById('metaIgUserId').value = m.igUserId;
        if (m.pixelId && !document.getElementById('metaPixelId').value) document.getElementById('metaPixelId').value = m.pixelId;
        const raw = document.getElementById('statusRaw');
        raw.style.display = 'block';
        raw.textContent = JSON.stringify(m, null, 2);
      } catch (e) {
        document.getElementById('statusLine').textContent = 'Error memuat status: ' + e.message;
      }
    }

    async function discoverAssets() {
      const token = document.getElementById('metaToken').value.trim();
      const out = document.getElementById('method1Out');
      out.style.display = 'block';
      if (!token) {
        out.textContent = 'Harap tempel Meta Access Token (EAA...) terlebih dahulu.';
        return;
      }
      out.textContent = 'Mendeteksi Identity, Pages, Instagram Business, Ad Accounts, dan Pixel di graph.facebook.com/v25.0...';
      try {
        const res = await fetch('/api/meta/discover', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
          body: JSON.stringify({ metaAccessToken: token })
        });
        const data = await res.json();
        out.textContent = JSON.stringify(data, null, 2);
        discoveredPages = data.pages || [];
        discoveredAccts = data.adAccounts || [];

        const pSel = document.getElementById('pageSelect');
        pSel.innerHTML = discoveredPages.length
          ? discoveredPages.map((p, i) => '<option value="' + i + '">' + p.name + ' (' + p.id + ')' + (p.igUsername ? ' • IG: @' + p.igUsername : '') + '</option>').join('')
          : '<option value="">Tidak ada /me/accounts (bisa isi Page ID manual di bawah)</option>';

        const aSel = document.getElementById('acctSelect');
        aSel.innerHTML = discoveredAccts.length
          ? discoveredAccts.map((a, i) => '<option value="' + i + '">' + a.name + ' (' + a.id + ' • ' + (a.currency || 'IDR') + ')</option>').join('')
          : '<option value="">Tidak ada /me/adaccounts (bisa isi act_... manual di bawah)</option>';

        const auto = data.autoSelected || {};
        if (auto.pageId) document.getElementById('metaPageId').value = auto.pageId;
        else if (!document.getElementById('metaPageId').value && data.identity?.id && discoveredPages.length === 0) {
          document.getElementById('metaPageId').value = data.identity.id;
        }
        if (auto.pageAccessToken) document.getElementById('metaPageToken').value = auto.pageAccessToken;
        if (auto.igUserId) document.getElementById('metaIgUserId').value = auto.igUserId;
        if (auto.adAccountId) document.getElementById('metaAdAccountId').value = auto.adAccountId;
        if (auto.pixelId) document.getElementById('metaPixelId').value = auto.pixelId;
      } catch (err) {
        out.textContent = 'Gagal deteksi: ' + err.message;
      }
    }

    function onPageSelectChange() {
      const idx = document.getElementById('pageSelect').value;
      const p = discoveredPages[Number(idx)];
      if (!p) return;
      document.getElementById('metaPageId').value = p.id || '';
      document.getElementById('metaPageToken').value = p.accessToken || '';
      if (p.igUserId) document.getElementById('metaIgUserId').value = p.igUserId;
    }

    function onAcctSelectChange() {
      const idx = document.getElementById('acctSelect').value;
      const a = discoveredAccts[Number(idx)];
      if (!a) return;
      document.getElementById('metaAdAccountId').value = a.id || '';
      if (a.pixels && a.pixels[0]) document.getElementById('metaPixelId').value = a.pixels[0].id;
    }

    async function saveAndConnect() {
      const out = document.getElementById('method1Out');
      out.style.display = 'block';
      out.textContent = 'Menyimpan ke Cloud Postgres, menyinkronkan ke n8n, dan memverifikasi live ke Meta v25.0...';
      try {
        const res = await fetch('/api/meta/connect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
          body: JSON.stringify({
            metaAccessToken: document.getElementById('metaToken').value.trim(),
            metaPageAccessToken: document.getElementById('metaPageToken').value.trim(),
            metaPageId: document.getElementById('metaPageId').value.trim(),
            metaAdAccountId: document.getElementById('metaAdAccountId').value.trim(),
            metaIgUserId: document.getElementById('metaIgUserId').value.trim(),
            metaPixelId: document.getElementById('metaPixelId').value.trim()
          })
        });
        const data = await res.json();
        out.textContent = JSON.stringify(data, null, 2);
        await refreshStatus();
      } catch (err) {
        out.textContent = 'Error menyimpan koneksi: ' + err.message;
      }
    }

    async function startMetaOAuth() {
      const appId = document.getElementById('oauthAppId').value.trim();
      const appSecret = document.getElementById('oauthAppSecret').value.trim();
      const out = document.getElementById('oauthOut');
      out.style.display = 'block';
      if (!appId || !appSecret) {
        out.textContent = 'Masukkan Meta App ID dan Meta App Secret terlebih dahulu.';
        return;
      }
      out.textContent = 'Menyimpan konfigurasi OAuth & membuka dialog login Facebook...';
      const res = await fetch('/api/meta/oauth-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
        body: JSON.stringify({ metaAppId: appId, metaAppSecret: appSecret })
      });
      const data = await res.json();
      if (data.ok && data.startUrl) {
        window.location.href = data.startUrl;
      } else {
        out.textContent = JSON.stringify(data, null, 2);
      }
    }

    checkQueryBanner();
    refreshStatus();
  </script>
</body>
</html>`;
}
