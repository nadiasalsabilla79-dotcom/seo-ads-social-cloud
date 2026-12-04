export function renderAdsStudioHtml(config, studioToken = "") {
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Enterprise Pro Ads Studio v6.0 — DeepOcean Muse &amp; DaftarMitra ID</title>
  <style>
    :root {
      --bg: #070a10;
      --card: #0f1522;
      --subcard: #090d16;
      --border: #1e293b;
      --text: #f1f5f9;
      --muted: #94a3b8;
      --accent: #10b981;
      --cyan: #06b6d4;
      --warn: #f59e0b;
      --danger: #ef4444;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg); color: var(--text); line-height: 1.5; padding: 24px 18px 80px;
    }
    .wrap { max-width: 1260px; margin: 0 auto; }
    header {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
      gap: 14px; padding-bottom: 18px; border-bottom: 1px solid var(--border); margin-bottom: 18px;
    }
    .badge {
      display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 11.5px; font-weight: 700;
      background: rgba(16,185,129,0.15); color: var(--accent); border: 1px solid rgba(16,185,129,0.35);
    }
    h1 { font-size: 23px; margin-top: 6px; }
    .sub { color: var(--muted); font-size: 13px; }
    .tabs {
      display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px;
      border-bottom: 1px solid var(--border); padding-bottom: 12px;
    }
    .tab-btn {
      background: #0d1320; color: var(--muted); border: 1px solid var(--border);
      padding: 9px 14px; border-radius: 9px; font-size: 13px; font-weight: 600; cursor: pointer;
    }
    .tab-btn.active {
      background: rgba(16,185,129,0.18); color: #6ee7b7; border-color: var(--accent);
    }
    .tab-pane { display: none; }
    .tab-pane.active { display: block; }
    .layout { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 18px; margin-bottom: 22px; }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    @media (max-width: 900px) { .layout, .grid2, .grid3 { grid-template-columns: 1fr; } }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 20px; margin-bottom: 18px; }
    .card h2 { font-size: 16.5px; margin-bottom: 12px; }
    label { display: block; font-size: 12px; font-weight: 600; color: var(--muted); margin-bottom: 4px; }
    input, select, textarea {
      width: 100%; background: var(--subcard); border: 1px solid var(--border); color: var(--text);
      padding: 9px 11px; border-radius: 8px; font-size: 13px; margin-bottom: 12px;
    }
    textarea { min-height: 78px; resize: vertical; }
    .dropzone {
      border: 2px dashed #334155; border-radius: 12px; padding: 18px; text-align: center;
      cursor: pointer; background: var(--subcard); margin-bottom: 14px;
    }
    .dropzone:hover { border-color: var(--accent); }
    .channels { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
    .chip {
      display: inline-flex; align-items: center; gap: 6px; background: var(--subcard); border: 1px solid var(--border);
      padding: 6px 11px; border-radius: 8px; font-size: 12px; cursor: pointer;
    }
    .chip input { width: auto; margin: 0; }
    .tag-pill {
      display: inline-flex; align-items: center; gap: 6px; background: rgba(6,182,212,0.16);
      border: 1px solid rgba(6,182,212,0.4); color: #67e8f9;
      padding: 4px 9px; border-radius: 999px; font-size: 11.5px; margin: 3px 4px 3px 0; cursor: pointer;
    }
    .btn {
      background: var(--accent); color: #03150e; font-weight: 700; border: none;
      padding: 10px 16px; border-radius: 9px; cursor: pointer; font-size: 13.5px;
    }
    .btn-cyan {
      background: #0ea5e9; color: #02131d; font-weight: 700; border: none;
      padding: 9px 14px; border-radius: 8px; cursor: pointer; font-size: 12.5px;
    }
    .btn-sec {
      background: #1e293b; color: var(--text); font-weight: 600; border: 1px solid #334155;
      padding: 7px 11px; border-radius: 7px; cursor: pointer; font-size: 12px; text-decoration: none; display: inline-block;
    }
    .btn-warn { background: #78350f; color: #fde68a; border: 1px solid #f59e0b; padding: 5px 9px; border-radius: 6px; font-size: 11.5px; cursor: pointer; font-weight: 600; }
    .preview-box {
      background: #080b13; border: 1px solid var(--border); border-radius: 12px; padding: 12px;
      min-height: 210px; display: flex; flex-direction: column; justify-content: center; align-items: center;
    }
    .preview-box img, .preview-box video { max-width: 100%; max-height: 290px; border-radius: 8px; }
    .gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px; }
    .ad-item { background: #0b101b; border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
    .ad-media { height: 170px; background: #05080e; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .ad-media img, .ad-media video { width: 100%; height: 100%; object-fit: cover; }
    .ad-body { padding: 12px; font-size: 12.5px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 10px; margin: 12px 0; }
    .kpi { background: var(--subcard); border: 1px solid var(--border); border-radius: 10px; padding: 12px; }
    .kpi .k-lbl { font-size: 11px; color: var(--muted); text-transform: uppercase; }
    .kpi .k-val { font-size: 18px; font-weight: 800; margin-top: 3px; color: #fff; }
    table { width: 100%; border-collapse: collapse; font-size: 12.5px; margin-top: 10px; }
    th, td { text-align: left; padding: 9px 8px; border-bottom: 1px solid var(--border); vertical-align: top; }
    th { color: var(--muted); font-size: 11.5px; text-transform: uppercase; }
    a { color: var(--cyan); text-decoration: none; }
    a:hover { text-decoration: underline; }
    pre {
      background: #05080f; border: 1px solid var(--border); border-radius: 8px;
      padding: 11px; font-size: 12px; overflow-x: auto; margin-top: 10px; color: #cbd5e1; max-height: 300px;
    }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <span class="badge">v6.0 ENTERPRISE PRO MEDIA BUYING SUITE • META ODAX + DCO + CAPI + GOOGLE PMAX + TIKTOK SPARK</span>
        <h1>Upload Materi Iklan &amp; Pusat Kendali Media Buying Pro</h1>
        <p class="sub">Semua fitur profesional media buyer (ODAX Objective, Cost Cap/Min ROAS Bid, Dynamic Creative, Live Ads Manager, Audiences/Lookalike, Policy Scanner, Break-Even Simulator, Spy &amp; PMax) dalam 1 panel.</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <a href="/" class="btn-sec">&larr; Command Center</a>
        <button class="btn-sec" onclick="fillPreset('muse')">Template DeepOcean Muse</button>
        <button class="btn-sec" onclick="fillPreset('mitra')">Template DaftarMitra ID</button>
      </div>
    </header>

    <div class="card" style="border-color:#1e3a5f">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px">
        <div>
          <h2 style="margin:0">Status &amp; Koneksi Live Meta Graph + Ads Manager API (v25.0)</h2>
          <p class="sub" id="metaStatusLine">Memeriksa status koneksi ke graph.facebook.com/v25.0...</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <a href="/connect-meta" class="btn-cyan" style="text-decoration:none">Wizard Koneksi Meta (/connect-meta) &rarr;</a>
          <button class="btn-sec" onclick="toggleMetaForm()">Form Token Cepat</button>
        </div>
      </div>
      <div id="metaConfigForm" style="display:none;padding-top:12px;margin-top:12px;border-top:1px solid var(--border)">
        <div class="grid2">
          <div>
            <label>Meta System User / Page Access Token (EAA...)</label>
            <input id="metaToken" type="password" placeholder="EAA..." />
          </div>
          <div>
            <label>Facebook Page ID (Kosongkan untuk Auto-Detect)</label>
            <input id="metaPageId" placeholder="110158901669453" />
          </div>
          <div>
            <label>Meta Ad Account ID (act_...)</label>
            <input id="metaAdAccountId" placeholder="act_280461059406312" />
          </div>
          <div>
            <label>IG User ID &amp; Pixel ID (Opsional, pisahkan koma)</label>
            <input id="metaIgAndPixel" placeholder=", 651190968690014" />
          </div>
        </div>
        <button class="btn" onclick="saveMetaConnection()">Simpan &amp; Verifikasi Live ke Meta v25.0</button>
        <pre id="metaVerifyOut" style="display:none"></pre>
      </div>
    </div>

    <div class="tabs">
      <button class="tab-btn active" onclick="openTab('tab1', this)">1. Peluncur Pro &amp; DCO</button>
      <button class="tab-btn" onclick="openTab('tab2', this); loadLiveCampaigns();">2. Live Ads Manager</button>
      <button class="tab-btn" onclick="openTab('tab3', this); loadCustomAudiences();">3. Audiences, Lookalike &amp; CAPI</button>
      <button class="tab-btn" onclick="openTab('tab4', this); loadRules();">4. Guardrail Rules Otomatis</button>
      <button class="tab-btn" onclick="openTab('tab5', this); runUnitEcon();">5. Kalkulator ROAS &amp; Policy Check</button>
      <button class="tab-btn" onclick="openTab('tab6', this)">6. Ad Spy + Google PMax &amp; TikTok</button>
    </div>

    <!-- TAB 1: PRO CAMPAIGN LAUNCHER + DCO + INTEREST/GEO SEARCH -->
    <div id="tab1" class="tab-pane active">
      <div class="layout">
        <div class="card">
          <h2>Peluncur Kampanye Pro (ODAX + Targeting + Dynamic Creative)</h2>
          <div class="dropzone" onclick="document.getElementById('fileInput').click()">
            <p id="fileLabel" style="font-weight:600;color:#e2e8f0">Klik pilih Gambar (.png/.jpg/.webp) atau Video Reels/Ads (.mp4)</p>
            <p class="sub">Upload paralel ke Railway MinIO S3 CDN + Meta /adimages API v25.0</p>
            <input id="fileInput" type="file" accept="image/*,video/mp4,video/quicktime" style="display:none" onchange="onFilePicked(event)" />
          </div>

          <div class="grid2">
            <div>
              <label>Brand / Domain Bisnis</label>
              <select id="brandDomain" onchange="onBrandChange()">
                <option value="muse.deepocean.studio">muse.deepocean.studio — DeepOcean Muse</option>
                <option value="daftarmitra.co">daftarmitra.co — DaftarMitra ID</option>
              </select>
            </div>
            <div>
              <label>Nama Kampanye</label>
              <input id="campaignName" value="Muse - Promo AI Tools &amp; Streaming QRIS Instan" />
            </div>
            <div>
              <label>Facebook Page Tujuan (Auto dari Meta)</label>
              <select id="targetPageId"><option value="">-- Memuat Page --</option></select>
            </div>
            <div>
              <label>Meta Ad Account (Ads Manager)</label>
              <select id="targetAdAccountId"><option value="">-- Memuat Ad Account --</option></select>
            </div>
          </div>

          <div class="grid3">
            <div>
              <label>ODAX Objective</label>
              <select id="odaxObjective">
                <option value="OUTCOME_SALES">OUTCOME_SALES (Konversi Purchase)</option>
                <option value="OUTCOME_LEADS">OUTCOME_LEADS (Leads / Registrasi)</option>
                <option value="OUTCOME_TRAFFIC" selected>OUTCOME_TRAFFIC (Klik Link / Landing)</option>
                <option value="OUTCOME_ENGAGEMENT">OUTCOME_ENGAGEMENT (Interaksi)</option>
                <option value="OUTCOME_AWARENESS">OUTCOME_AWARENESS (Reach / Branding)</option>
              </select>
            </div>
            <div>
              <label>Event Konversi Pixel</label>
              <select id="conversionEvent">
                <option value="PURCHASE">PURCHASE (Pembelian)</option>
                <option value="LEAD">LEAD (Prospek / Form)</option>
                <option value="COMPLETE_REGISTRATION">COMPLETE_REGISTRATION</option>
              </select>
            </div>
            <div>
              <label>Status Saat Dibuat</label>
              <select id="metaAdStatus">
                <option value="PAUSED">PAUSED — Draft Aman</option>
                <option value="ACTIVE">ACTIVE — Langsung Tayang Live</option>
              </select>
            </div>
          </div>

          <div class="grid3">
            <div>
              <label>Struktur Budget</label>
              <select id="budgetMode">
                <option value="ABO">ABO (AdSet Budget Optimization)</option>
                <option value="CBO">CBO (Advantage+ Campaign Budget)</option>
              </select>
            </div>
            <div>
              <label>Budget Harian (IDR)</label>
              <input id="dailyBudget" type="number" value="150000" />
            </div>
            <div>
              <label>Strategi Bidding Meta</label>
              <select id="bidStrategy">
                <option value="LOWEST_COST_WITHOUT_CAP">Lowest Cost (Volume Tertinggi)</option>
                <option value="COST_CAP">Cost Cap (Target CPA Maksimal)</option>
                <option value="BID_CAP">Bid Cap (Batas Lelang Maksimal)</option>
                <option value="LOWEST_COST_WITH_MIN_ROAS">Min ROAS Goal</option>
              </select>
            </div>
          </div>

          <div class="grid3">
            <div>
              <label>Nilai Cost Cap / Bid Cap (IDR)</label>
              <input id="bidAmountIdr" type="number" value="25000" />
            </div>
            <div>
              <label>Min ROAS Floor (x)</label>
              <input id="minRoasFloor" type="number" step="0.1" value="2.5" />
            </div>
            <div>
              <label>Tombol CTA</label>
              <select id="ctaBtn">
                <option value="SHOP_NOW">SHOP_NOW (Beli Sekarang)</option>
                <option value="SIGN_UP">SIGN_UP (Daftar Sekarang)</option>
                <option value="LEARN_MORE">LEARN_MORE (Pelajari)</option>
                <option value="WHATSAPP_MESSAGE">WHATSAPP_MESSAGE</option>
              </select>
            </div>
          </div>

          <div style="background:var(--subcard);border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:14px">
            <label style="color:#67e8f9">Pro Audience &amp; Targeting (Live Meta Interest / Kota ID)</label>
            <div class="grid3">
              <div><label>Usia Min</label><input id="ageMin" type="number" value="18" /></div>
              <div><label>Usia Max</label><input id="ageMax" type="number" value="55" /></div>
              <div>
                <label>Gender &amp; Advantage+</label>
                <select id="genderSelect">
                  <option value="all">Semua Gender (Adv+ ON)</option>
                  <option value="male">Pria</option>
                  <option value="female">Wanita</option>
                </select>
              </div>
            </div>
            <label class="chip" style="margin-bottom:10px"><input id="advAudience" type="checkbox" checked /> Aktifkan Meta Advantage+ Audience (Sinyal Minat Diperluas AI)</label>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <select id="targetSearchType" style="max-width:160px;margin-bottom:6px">
                <option value="interest">Minat (Interest)</option>
                <option value="city">Kota / Provinsi ID</option>
              </select>
              <input id="targetQuery" placeholder="Cari minat (AI, Canva, Ojol) atau kota (Jakarta, Surabaya)..." style="flex:1;margin-bottom:6px" />
              <button class="btn-cyan" style="margin-bottom:6px" onclick="searchMetaTarget()">Cari di Meta API</button>
            </div>
            <div id="targetResults" style="margin-top:6px"></div>
            <div id="selectedTargetChips" style="margin-top:6px;font-size:12px;color:var(--muted)">Belum ada filter minat/kota dipilih (default: Seluruh Indonesia Broad).</div>
          </div>

          <label>Channel Distribusi Otomatis</label>
          <div class="channels">
            <label class="chip"><input type="checkbox" class="ch" value="meta_paid_ads" checked /> Meta Paid Ads (FB/IG)</label>
            <label class="chip"><input type="checkbox" class="ch" value="fb_ig_organic" checked /> FB &amp; IG Feed/Reels</label>
            <label class="chip"><input type="checkbox" class="ch" value="tiktok_ads" /> TikTok Spark Queue</label>
            <label class="chip"><input type="checkbox" class="ch" value="google_pmax" /> Google PMax Queue</label>
          </div>

          <label>Headline Utama (Maks 40 Karakter Optimal)</label>
          <input id="headline" value="Akun AI &amp; Streaming Aktif Dalam 15 Detik" />

          <label>Teks Utama Iklan (0% Penalti Outbound Link)</label>
          <textarea id="primaryText">Akses ChatGPT, Claude, Canva, hingga YouTube Premium dengan pengiriman otomatis kurang dari 15 detik via QRIS &amp; USDT. Tanpa kartu kredit luar negeri.</textarea>

          <label>URL Tujuan (Otomatis Shortlink Shlink + UTM + QR SVG)</label>
          <input id="destUrl" value="https://muse.deepocean.studio" />

          <div style="background:var(--subcard);border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:14px">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
              <label class="chip" style="margin:0"><input id="dcoEnabled" type="checkbox" /> Aktifkan Meta Dynamic Creative (DCO asset_feed_spec: Multi-Headline &amp; Hook)</label>
              <button class="btn-sec" onclick="autoFillDcoVariants()">Auto-Generate 5 Hook &amp; Headline DCO</button>
            </div>
            <div id="dcoBox" class="grid2" style="margin-top:8px">
              <div>
                <label>Variasi Headline DCO (1 baris = 1 headline, maks 5)</label>
                <textarea id="headlineVariants" placeholder="Otomatis terisi saat klik Auto-Generate..."></textarea>
              </div>
              <div>
                <label>Variasi Primary Text DCO (1 baris = 1 hook, maks 5)</label>
                <textarea id="primaryTextVariants" placeholder="Otomatis terisi saat klik Auto-Generate..."></textarea>
              </div>
            </div>
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button class="btn-cyan" onclick="preflightCheckTab1()">Cek Kebijakan Meta/TikTok Dulu</button>
            <button class="btn" id="submitBtn" style="flex:1" onclick="uploadAndLaunch()">Upload S3 &amp; Luncurkan Kampanye Pro Sekarang</button>
          </div>
          <pre id="uploadResult">Belum ada upload/launch baru pada sesi ini.</pre>
        </div>

        <div>
          <div class="card">
            <h2>Live Preview Iklan</h2>
            <div class="preview-box" id="previewBox">
              <p class="sub">Pilih gambar atau video di sebelah kiri untuk melihat preview tampilan.</p>
            </div>
            <div style="margin-top:12px;padding:12px;background:var(--subcard);border-radius:10px;border:1px solid var(--border)">
              <div style="font-size:11px;color:var(--accent);font-weight:700" id="prevDomain">MUSE.DEEPOCEAN.STUDIO</div>
              <div style="font-size:14.5px;font-weight:700;margin:4px 0" id="prevHeadline">Akun AI &amp; Streaming Aktif Dalam 15 Detik</div>
              <div style="font-size:12.5px;color:#cbd5e1" id="prevBody">Akses ChatGPT, Claude, Canva, hingga YouTube Premium dengan pengiriman otomatis kurang dari 15 detik via QRIS.</div>
            </div>
          </div>
          <div class="card">
            <h2>Checklist Cepat Media Buyer Pro</h2>
            <ul style="font-size:12.5px;color:var(--muted);padding-left:18px;line-height:1.8">
              <li><b>DCO Asset Feed:</b> Campur 3-5 sudut hook berbeda agar algoritma Andromeda bebas memilih pemenang lelang.</li>
              <li><b>Cost Cap / Min ROAS:</b> Hitung Break-Even ROAS &amp; Target CPA di Tab 5 lalu klik "Terapkan ke Tab 1".</li>
              <li><b>Cooldown Scaling:</b> Jangan naikkan budget melebihi +15% per 24 jam agar Learning Phase tidak reset.</li>
              <li><b>Server-Side CAPI:</b> Kirim event ter-hash SHA-256 ke Pixel <code>651190968690014</code> untuk mengatasi iOS AppTracking.</li>
            </ul>
          </div>
        </div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
          <h2 style="margin:0">Galeri Kampanye &amp; Kreatif Cloud (MinIO S3 + Postgres)</h2>
          <button class="btn-sec" onclick="loadCampaigns()">Refresh Galeri</button>
        </div>
        <div class="gallery" id="adGallery"><p class="sub">Memuat daftar kampanye...</p></div>
      </div>
    </div>

    <!-- TAB 2: LIVE META ADS MANAGER CONTROL TOWER -->
    <div id="tab2" class="tab-pane">
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">
          <div>
            <h2 style="margin:0">Live Meta Ads Manager Control Tower (v25.0)</h2>
            <p class="sub">Tarik metrik real-time dari Ads Manager &amp; eksekusi Pause, Aktifkan, Scale +15%, Trim -20%, atau Clone A/B 1-klik.</p>
          </div>
          <button class="btn-cyan" onclick="loadLiveCampaigns()">Refresh Kampanye Live Meta</button>
        </div>
        <div id="liveCampaignsTable"><p class="sub">Memuat kampanye live dari Meta Marketing API...</p></div>
        <pre id="liveMutationOut" style="display:none"></pre>
      </div>
    </div>

    <!-- TAB 3: CUSTOM AUDIENCES + LOOKALIKE + CAPI TESTER -->
    <div id="tab3" class="tab-pane">
      <div class="grid2">
        <div class="card">
          <h2>Buat Custom Audience &amp; Lookalike (1%-10%)</h2>
          <label>Jenis Audience</label>
          <select id="audKind" onchange="toggleAudFields()">
            <option value="WEBSITE_PIXEL">Website Pixel Retargeting (Pengunjung Web / Pembeli)</option>
            <option value="CUSTOMER_LIST">Customer List Upload (Hash SHA-256 Email / HP)</option>
            <option value="LOOKALIKE">Lookalike Audience (Mirip Seed Audience ID)</option>
          </select>
          <label>Nama Audience</label>
          <input id="audName" value="Muse - Website Visitors 30D" />

          <div id="audPixelFields">
            <div class="grid2">
              <div><label>Retensi (Hari, 1-180)</label><input id="audRetentionDays" type="number" value="30" /></div>
              <div>
                <label>Event Pixel</label>
                <select id="audEventName"><option value="PageView">PageView (Semua Pengunjung)</option><option value="Purchase">Purchase</option><option value="Lead">Lead</option></select>
              </div>
            </div>
            <label>Filter URL Mengandung Kata (Opsional)</label>
            <input id="audUrlContains" placeholder="Contoh: checkout atau mitra (kosongkan = semua)" />
          </div>

          <div id="audListFields" style="display:none">
            <label>Daftar Email / No HP Customer (1 baris = 1 kontak, di-hash SHA-256 sebelum dikirim ke Meta)</label>
            <textarea id="audRawLines" placeholder="buyer1@gmail.com&#10;6281234567890"></textarea>
          </div>

          <div id="audLalFields" style="display:none">
            <label>Pilih Seed Custom Audience Asal</label>
            <select id="lalOriginSelect"><option value="">-- Klik Refresh Custom Audiences --</option></select>
            <label>Persentase Lookalike Indonesia (1% - 10%)</label>
            <input id="lalRatioPct" type="number" min="1" max="10" value="1" />
          </div>

          <button class="btn" onclick="createAudienceNow()">Buat Audience di Meta Ads Manager</button>
          <pre id="audCreateOut" style="display:none"></pre>
        </div>

        <div class="card">
          <h2>Server-Side Meta Conversions API (CAPI) &amp; Test Events</h2>
          <p class="sub" style="margin-bottom:10px">Kirim event ter-hash SHA-256 langsung ke Pixel Anda untuk akurasi EMQ &gt; 8.5 (bebas adblocker &amp; iOS).</p>
          <div class="grid2">
            <div>
              <label>Event Name</label>
              <select id="capiEvent"><option value="Purchase">Purchase</option><option value="Lead">Lead</option><option value="ViewContent">ViewContent</option><option value="InitiateCheckout">InitiateCheckout</option></select>
            </div>
            <div><label>Nilai Transaksi (IDR)</label><input id="capiValue" type="number" value="150000" /></div>
          </div>
          <label>Email Pembeli / Prospek (Otomatis SHA-256)</label>
          <input id="capiEmail" value="buyer.test@muse.deepocean.studio" />
          <label>Meta Events Manager Test Event Code (Opsional: contoh TEST12345)</label>
          <input id="capiTestCode" placeholder="Isi Test Event Code dari Events Manager jika ingin test event live" />
          <button class="btn-cyan" onclick="sendTestCapi()">Kirim Event CAPI Sekarang</button>
          <pre id="capiOut" style="display:none"></pre>
        </div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h2 style="margin:0">Daftar Custom &amp; Lookalike Audiences di Ad Account Aktif</h2>
          <button class="btn-sec" onclick="loadCustomAudiences()">Refresh Audiences</button>
        </div>
        <pre id="audListOut">Memuat daftar Custom Audiences...</pre>
      </div>
    </div>

    <!-- TAB 4: AUTOMATED GUARDRAIL RULES -->
    <div id="tab4" class="tab-pane">
      <div class="card">
        <h2>Engine Aturan Otomatis (Stop-Loss &amp; +15% Scaling Cooldown 24 Jam)</h2>
        <p class="sub" style="margin-bottom:14px">Aturan tersimpan di Cloud Postgres dan dieksekusi oleh Cron &amp; n8n Webhook setiap hari.</p>
        <div class="grid3">
          <div><label>Stop-Loss Zero-Conv Spend ($/eq)</label><input id="ruleMaxSpend" type="number" value="15" /></div>
          <div><label>Minimum ROAS Floor (x)</label><input id="ruleMinRoas" type="number" step="0.1" value="1.2" /></div>
          <div><label>Winner Scale ROAS Trigger (x)</label><input id="ruleScaleRoas" type="number" step="0.1" value="2.8" /></div>
          <div><label>Max Fatigue Frequency</label><input id="ruleMaxFreq" type="number" step="0.1" value="3.2" /></div>
          <div><label>Minimum CTR (%)</label><input id="ruleMinCtr" type="number" step="0.1" value="0.9" /></div>
          <div><label>Thumbstop Hook Floor (%)</label><input id="ruleMinThumb" type="number" value="28" /></div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn" onclick="saveRules()">Simpan Rules ke Cloud Postgres</button>
          <button class="btn-cyan" onclick="runLiveGuardrailNow()">Jalankan Audit Paid Ads Live Sekarang</button>
        </div>
        <pre id="rulesOut">Memuat konfigurasi rules...</pre>
      </div>
    </div>

    <!-- TAB 5: UNIT ECONOMICS CALCULATOR & AD POLICY SCANNER -->
    <div id="tab5" class="tab-pane">
      <div class="grid2">
        <div class="card">
          <h2>Kalkulator Break-Even ROAS, CPA &amp; Proyeksi Profit</h2>
          <div class="grid2">
            <div><label>Harga Jual / AOV (IDR)</label><input id="ecAov" type="number" value="150000" oninput="runUnitEcon()" /></div>
            <div><label>HPP / Modal Produk (IDR)</label><input id="ecCogs" type="number" value="45000" oninput="runUnitEcon()" /></div>
            <div><label>Biaya Payment / QRIS (%)</label><input id="ecFee" type="number" step="0.1" value="0.7" oninput="runUnitEcon()" /></div>
            <div><label>Target Margin Net (%)</label><input id="ecMargin" type="number" value="25" oninput="runUnitEcon()" /></div>
            <div><label>Budget Iklan / Hari (IDR)</label><input id="ecBudget" type="number" value="300000" oninput="runUnitEcon()" /></div>
            <div><label>Estimasi CPC (IDR)</label><input id="ecCpc" type="number" value="1500" oninput="runUnitEcon()" /></div>
            <div><label>Estimasi Conversion Rate (%)</label><input id="ecCvr" type="number" step="0.1" value="3.5" oninput="runUnitEcon()" /></div>
          </div>
          <div class="kpi-grid" id="econKpis"></div>
          <button class="btn" onclick="applyEconToTab1()">Terapkan Target CPA &amp; Budget ke Tab 1</button>
        </div>

        <div class="card">
          <h2>Pre-Flight Ad Policy Compliance Scanner (Anti-Banned)</h2>
          <p class="sub" style="margin-bottom:10px">Deteksi klaim terlarang, personal attributes, ALL-CAPS, spam tanda seru &amp; pemotongan mobile sebelum iklan dikirim ke Meta/TikTok.</p>
          <label>Uji Headline</label>
          <input id="polHeadline" value="AKUN AI &amp; STREAMING AKTIF 15 DETIK!!!" />
          <label>Uji Teks Utama / Hook</label>
          <textarea id="polBody">Apakah kamu bangkrut bayar langganan mahal? Dijamin 100% untung cek https://muse.deepocean.studio sekarang!!!</textarea>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn-cyan" onclick="runPolicyScan()">Scan Kebijakan Iklan</button>
            <button class="btn" onclick="applySafeCopyToTab1()">Pakai Safe Rewrite ke Tab 1</button>
          </div>
          <pre id="polOut">Klik Scan Kebijakan Iklan untuk memeriksa skor kepatuhan 0-100.</pre>
        </div>
      </div>
    </div>

    <!-- TAB 6: COMPETITOR AD SPY + GOOGLE PMAX & TIKTOK SPARK PACK -->
    <div id="tab6" class="tab-pane">
      <div class="card">
        <h2>Competitor Ad Spy &amp; SERP Intelligence (OpenSERP + SearXNG + Crawl4AI)</h2>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px">
          <input id="spyKw" value="beli akun chatgpt plus qris" placeholder="Keyword kompetitor / produk..." style="flex:1;margin-bottom:0" />
          <button class="btn-cyan" onclick="runCompetitorSpy()">Mata-Matai Iklan &amp; SERP Kompetitor</button>
        </div>
        <pre id="spyOut">Klik tombol di atas untuk memindai sudut iklan kompetitor + link langsung ke Meta Ad Library ID, Google Ads Transparency ID &amp; TikTok Creative Center.</pre>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
          <div>
            <h2 style="margin:0">Generator Paket Iklan Google PMax + TikTok Spark + Meta DCO</h2>
            <p class="sub">Hasilkan 15 Headline PMax (&le;30 kar), 5 Long Headline, 4 Deskripsi, Negative Keywords Shield, dan 3 Script Video UGC TikTok 15 detik dalam 1 klik.</p>
          </div>
          <button class="btn" onclick="generateMultiPack()">Generate Paket Multi-Channel Lengkap</button>
        </div>
        <pre id="packOut">Klik tombol untuk menghasilkan paket iklan multi-channel siap salin untuk muse.deepocean.studio atau daftarmitra.co.</pre>
      </div>
    </div>
  </div>

  <script>
    const STUDIO_TOKEN = ${JSON.stringify(studioToken)};
    let selectedFileBase64 = '';
    let selectedFileName = '';
    let selectedFileMime = '';
    let selectedInterests = [];
    let selectedCities = [];
    let lastEconResult = null;
    let lastSafeRewrite = null;

    function openTab(tabId, btnEl) {
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.getElementById(tabId).classList.add('active');
      if (btnEl) btnEl.classList.add('active');
    }

    ['headline', 'primaryText', 'brandDomain'].forEach(id => {
      document.getElementById(id).addEventListener('input', syncTextPreview);
    });

    function syncTextPreview() {
      document.getElementById('prevDomain').textContent = document.getElementById('brandDomain').value.toUpperCase();
      document.getElementById('prevHeadline').textContent = document.getElementById('headline').value;
      document.getElementById('prevBody').textContent = document.getElementById('primaryText').value;
    }

    function onBrandChange() {
      const b = document.getElementById('brandDomain').value;
      fillPreset(b.includes('daftarmitra') ? 'mitra' : 'muse');
    }

    function fillPreset(kind) {
      if (kind === 'mitra') {
        document.getElementById('brandDomain').value = 'daftarmitra.co';
        document.getElementById('campaignName').value = 'DaftarMitra - Rekrutmen Driver Gojek Grab Maxim Shopee';
        document.getElementById('odaxObjective').value = 'OUTCOME_LEADS';
        document.getElementById('conversionEvent').value = 'LEAD';
        document.getElementById('ctaBtn').value = 'SIGN_UP';
        document.getElementById('headline').value = 'Daftar Mitra Driver Online Resmi Di HP';
        document.getElementById('primaryText').value = 'Pra-registrasi kemitraan driver Gojek, Grab, Maxim, dan Shopee Driver dalam 1 portal ringan yang ramah semua handphone.';
        document.getElementById('destUrl').value = 'https://daftarmitra.co';
        document.getElementById('spyKw').value = 'daftar mitra driver gojek online';
      } else {
        document.getElementById('brandDomain').value = 'muse.deepocean.studio';
        document.getElementById('campaignName').value = 'Muse - Promo AI Tools & Streaming QRIS Instan';
        document.getElementById('odaxObjective').value = 'OUTCOME_TRAFFIC';
        document.getElementById('conversionEvent').value = 'PURCHASE';
        document.getElementById('ctaBtn').value = 'SHOP_NOW';
        document.getElementById('headline').value = 'Akun AI & Streaming Aktif 15 Detik';
        document.getElementById('primaryText').value = 'Akses ChatGPT, Claude, Canva, hingga YouTube Premium dengan pengiriman otomatis kurang dari 15 detik via QRIS & USDT.';
        document.getElementById('destUrl').value = 'https://muse.deepocean.studio';
        document.getElementById('spyKw').value = 'beli akun chatgpt plus qris';
      }
      syncTextPreview();
    }

    function onFilePicked(e) {
      const file = e.target.files[0];
      if (!file) return;
      selectedFileName = file.name;
      selectedFileMime = file.type || 'application/octet-stream';
      document.getElementById('fileLabel').textContent = file.name + ' (' + Math.round(file.size / 1024) + ' KB)';
      const reader = new FileReader();
      reader.onload = () => {
        selectedFileBase64 = reader.result;
        const box = document.getElementById('previewBox');
        box.innerHTML = selectedFileMime.startsWith('video/')
          ? '<video controls autoplay muted loop src="' + selectedFileBase64 + '"></video>'
          : '<img src="' + selectedFileBase64 + '" alt="Preview" />';
      };
      reader.readAsDataURL(file);
    }

    async function searchMetaTarget() {
      const q = document.getElementById('targetQuery').value.trim();
      const type = document.getElementById('targetSearchType').value;
      const box = document.getElementById('targetResults');
      if (!q) return;
      box.innerHTML = '<span class="sub">Mencari di Meta Targeting API...</span>';
      const res = await fetch('/api/ads/pro/targeting-search?type=' + encodeURIComponent(type) + '&q=' + encodeURIComponent(q));
      const data = await res.json();
      if (!data.ok || !data.items.length) {
        box.innerHTML = '<span class="sub">' + (data.error || 'Tidak ditemukan hasil.') + '</span>';
        return;
      }
      box.innerHTML = data.items.map((item, idx) => {
        const label = type === 'city'
          ? (item.name + (item.region ? ' (' + item.region + ')' : ''))
          : (item.name + (item.audienceSizeUpper ? ' (~' + Math.round(item.audienceSizeUpper/1000) + 'K)' : ''));
        return '<span class="tag-pill" onclick="addTargetItem(\\'' + type + '\\',' + idx + ')">+ ' + label + '</span>';
      }).join('');
      window._lastTargetResults = data.items;
    }

    function addTargetItem(type, idx) {
      const item = (window._lastTargetResults || [])[idx];
      if (!item) return;
      if (type === 'city') {
        if (!selectedCities.some(c => c.key === item.key)) selectedCities.push({ key: item.key, name: item.name });
      } else {
        if (!selectedInterests.some(i => i.id === item.id)) selectedInterests.push({ id: item.id, name: item.name });
      }
      renderTargetChips();
    }

    function removeTargetItem(type, val) {
      if (type === 'city') selectedCities = selectedCities.filter(c => c.key !== val);
      else selectedInterests = selectedInterests.filter(i => i.id !== val);
      renderTargetChips();
    }

    function renderTargetChips() {
      const el = document.getElementById('selectedTargetChips');
      if (!selectedInterests.length && !selectedCities.length) {
        el.innerHTML = 'Belum ada filter minat/kota dipilih (default: Seluruh Indonesia Broad).';
        return;
      }
      const cHtml = selectedCities.map(c => '<span class="tag-pill" onclick="removeTargetItem(\\'city\\',\\'' + c.key + '\\')">Kota: ' + c.name + ' &times;</span>').join('');
      const iHtml = selectedInterests.map(i => '<span class="tag-pill" onclick="removeTargetItem(\\'interest\\',\\'' + i.id + '\\')">Minat: ' + i.name + ' &times;</span>').join('');
      el.innerHTML = cHtml + iHtml;
    }

    async function autoFillDcoVariants() {
      document.getElementById('dcoEnabled').checked = true;
      const res = await fetch('/api/ads/pro/multichannel-pack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
        body: JSON.stringify({
          brandDomain: document.getElementById('brandDomain').value,
          campaignName: document.getElementById('campaignName').value,
          headline: document.getElementById('headline').value,
          primaryText: document.getElementById('primaryText').value,
          destinationUrl: document.getElementById('destUrl').value
        })
      });
      const data = await res.json();
      if (data.metaDcoVariants) {
        document.getElementById('headlineVariants').value = data.metaDcoVariants.headlines.join('\\n');
        document.getElementById('primaryTextVariants').value = data.metaDcoVariants.primaryTexts.join('\\n');
      }
    }

    async function preflightCheckTab1() {
      const res = await fetch('/api/ads/pro/policy-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
        body: JSON.stringify({
          headline: document.getElementById('headline').value,
          primaryText: document.getElementById('primaryText').value,
          destinationUrl: document.getElementById('destUrl').value
        })
      });
      document.getElementById('uploadResult').textContent = JSON.stringify(await res.json(), null, 2);
    }

    async function uploadAndLaunch() {
      if (!selectedFileBase64) {
        alert('Pilih file gambar atau video iklan terlebih dahulu.');
        return;
      }
      const btn = document.getElementById('submitBtn');
      btn.disabled = true;
      btn.textContent = 'Mengupload ke MinIO S3 + /adimages + Meluncurkan...';
      document.getElementById('uploadResult').textContent = 'Memproses upload S3 CDN, Shlink Shortlink, n8n Webhook & Meta Ads Manager v25.0...';

      const channels = Array.from(document.querySelectorAll('.ch:checked')).map(c => c.value);
      const headlineVariants = document.getElementById('headlineVariants').value.split(/\\r?\\n/).map(s => s.trim()).filter(Boolean);
      const primaryTextVariants = document.getElementById('primaryTextVariants').value.split(/\\r?\\n/).map(s => s.trim()).filter(Boolean);

      try {
        const res = await fetch('/api/ads/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
          body: JSON.stringify({
            fileName: selectedFileName,
            mimeType: selectedFileMime,
            base64Data: selectedFileBase64,
            brandDomain: document.getElementById('brandDomain').value,
            campaignName: document.getElementById('campaignName').value,
            metaPageId: document.getElementById('targetPageId')?.value || '',
            metaAdAccountId: document.getElementById('targetAdAccountId')?.value || '',
            metaAdStatus: document.getElementById('metaAdStatus')?.value || 'PAUSED',
            objective: document.getElementById('odaxObjective').value,
            conversionEvent: document.getElementById('conversionEvent').value,
            budgetMode: document.getElementById('budgetMode').value,
            bidStrategy: document.getElementById('bidStrategy').value,
            bidAmountIdr: Number(document.getElementById('bidAmountIdr').value || 25000),
            minRoasFloor: Number(document.getElementById('minRoasFloor').value || 2.5),
            ageMin: Number(document.getElementById('ageMin').value || 18),
            ageMax: Number(document.getElementById('ageMax').value || 55),
            gender: document.getElementById('genderSelect').value,
            advantageAudience: document.getElementById('advAudience').checked,
            interests: selectedInterests,
            cities: selectedCities,
            dcoEnabled: document.getElementById('dcoEnabled').checked,
            headlineVariants,
            primaryTextVariants,
            channels,
            dailyBudgetIdr: Number(document.getElementById('dailyBudget').value || 0),
            cta: document.getElementById('ctaBtn').value,
            headline: document.getElementById('headline').value,
            primaryText: document.getElementById('primaryText').value,
            destinationUrl: document.getElementById('destUrl').value
          })
        });
        document.getElementById('uploadResult').textContent = JSON.stringify(await res.json(), null, 2);
        await loadCampaigns();
      } catch (err) {
        document.getElementById('uploadResult').textContent = 'Error: ' + err.message;
      } finally {
        btn.disabled = false;
        btn.textContent = 'Upload S3 & Luncurkan Kampanye Pro Sekarang';
      }
    }

    async function loadCampaigns() {
      const res = await fetch('/api/ads/campaigns');
      const body = await res.json();
      const gal = document.getElementById('adGallery');
      if (!body.campaigns || body.campaigns.length === 0) {
        gal.innerHTML = '<p class="sub">Belum ada materi iklan yang diupload di sesi Studio ini.</p>';
        return;
      }
      gal.innerHTML = body.campaigns.map(c => {
        const isVid = String(c.media_mime || '').startsWith('video/');
        const mediaTag = isVid ? '<video controls muted src="' + c.media_url + '"></video>' : '<img src="' + c.media_url + '" alt="Ad Creative" />';
        const qrLink = '/api/qr?url=' + encodeURIComponent(c.short_url || c.destination_url);
        return '<div class="ad-item"><div class="ad-media">' + mediaTag + '</div><div class="ad-body">' +
          '<span class="badge" style="margin-bottom:5px">' + c.status + ' • ' + c.brand_domain + '</span>' +
          '<h4>' + (c.headline || c.campaign_name) + '</h4>' +
          '<p class="sub" style="margin-bottom:8px">' + (c.primary_text || '').slice(0, 100) + '</p>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;font-size:12px">' +
          '<a href="' + c.media_url + '" target="_blank">S3 Media &rarr;</a>' +
          (c.short_url ? '<a href="' + c.short_url + '" target="_blank">Shortlink &rarr;</a>' : '') +
          '<a href="' + qrLink + '" target="_blank">QR SVG &rarr;</a>' +
          '</div></div></div>';
      }).join('');
    }

    async function loadLiveCampaigns() {
      const acct = document.getElementById('targetAdAccountId')?.value || '';
      const wrap = document.getElementById('liveCampaignsTable');
      wrap.innerHTML = '<p class="sub">Memuat kampanye real-time dari Meta Ads Manager...</p>';
      const res = await fetch('/api/ads/pro/live-campaigns?adAccountId=' + encodeURIComponent(acct));
      const data = await res.json();
      if (!data.ok) {
        wrap.innerHTML = '<p style="color:#fca5a5">' + (data.error || 'Gagal memuat kampanye') + '</p>';
        return;
      }
      if (!data.campaigns.length) {
        wrap.innerHTML = '<p class="sub">Tidak ada kampanye pada Ad Account ' + data.adAccountId + '.</p>';
        return;
      }
      wrap.innerHTML = '<table><thead><tr><th>Kampanye</th><th>Status</th><th>Objective / Budget</th><th>Metrik (Spend / Klik / CTR / ROAS)</th><th>Aksi Live 1-Klik</th></tr></thead><tbody>' +
        data.campaigns.map(c => {
          const isAct = c.status === 'ACTIVE';
          const bdg = c.dailyBudgetIdr ? ('Rp ' + Number(c.dailyBudgetIdr).toLocaleString('id-ID') + '/hr') : 'ABO/Lifetime';
          const ins = c.insights || {};
          return '<tr><td><b>' + c.name + '</b><br/><span class="sub">' + c.id + '</span></td>' +
            '<td><span class="badge" style="' + (isAct ? '' : 'background:rgba(148,163,184,0.15);color:#cbd5e1;border-color:#475569') + '">' + c.effectiveStatus + '</span></td>' +
            '<td>' + (c.objective || '-') + '<br/><span class="sub">' + bdg + '</span></td>' +
            '<td>Spend: ' + ins.spend + ' | Klik: ' + ins.clicks + '<br/><span class="sub">CTR: ' + ins.ctr + '% | ROAS: ' + ins.roas + 'x</span></td>' +
            '<td style="display:flex;gap:5px;flex-wrap:wrap">' +
              '<button class="btn-sec" onclick="mutateCamp(\\'' + c.id + '\\',\\'' + (isAct ? 'PAUSE' : 'ACTIVATE') + '\\')">' + (isAct ? 'Pause' : 'Aktifkan') + '</button>' +
              '<button class="btn-sec" onclick="mutateCamp(\\'' + c.id + '\\',\\'SCALE_PLUS_15\\')">+15%</button>' +
              '<button class="btn-warn" onclick="mutateCamp(\\'' + c.id + '\\',\\'TRIM_MINUS_20\\')">-20%</button>' +
              '<button class="btn-sec" onclick="mutateCamp(\\'' + c.id + '\\',\\'CLONE_AB\\')">Clone A/B</button>' +
            '</td></tr>';
        }).join('') + '</tbody></table>';
    }

    async function mutateCamp(objectId, action) {
      const out = document.getElementById('liveMutationOut');
      out.style.display = 'block';
      out.textContent = 'Mengeksekusi ' + action + ' pada ' + objectId + '...';
      const res = await fetch('/api/ads/pro/campaign-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
        body: JSON.stringify({ objectId, action })
      });
      out.textContent = JSON.stringify(await res.json(), null, 2);
      await loadLiveCampaigns();
    }

    function toggleAudFields() {
      const k = document.getElementById('audKind').value;
      document.getElementById('audPixelFields').style.display = k === 'WEBSITE_PIXEL' ? 'block' : 'none';
      document.getElementById('audListFields').style.display = k === 'CUSTOMER_LIST' ? 'block' : 'none';
      document.getElementById('audLalFields').style.display = k === 'LOOKALIKE' ? 'block' : 'none';
    }

    async function loadCustomAudiences() {
      const acct = document.getElementById('targetAdAccountId')?.value || '';
      const res = await fetch('/api/ads/pro/audiences?adAccountId=' + encodeURIComponent(acct));
      const data = await res.json();
      document.getElementById('audListOut').textContent = JSON.stringify(data, null, 2);
      const sel = document.getElementById('lalOriginSelect');
      if (sel && data.audiences) {
        sel.innerHTML = data.audiences.length
          ? data.audiences.map(a => '<option value="' + a.id + '">' + a.name + ' (' + a.subtype + ' • ' + a.id + ')</option>').join('')
          : '<option value="">Belum ada Custom Audience — buat Website Pixel / Customer List dulu</option>';
      }
    }

    async function createAudienceNow() {
      const out = document.getElementById('audCreateOut');
      out.style.display = 'block';
      out.textContent = 'Membuat audience di Meta Ads Manager...';
      const kind = document.getElementById('audKind').value;
      const res = await fetch('/api/ads/pro/audiences/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
        body: JSON.stringify({
          adAccountId: document.getElementById('targetAdAccountId')?.value || '',
          kind,
          name: document.getElementById('audName').value,
          retentionDays: Number(document.getElementById('audRetentionDays').value || 30),
          eventName: document.getElementById('audEventName').value,
          urlContains: document.getElementById('audUrlContains').value,
          rawLines: document.getElementById('audRawLines').value,
          originAudienceId: document.getElementById('lalOriginSelect').value,
          ratioPct: Number(document.getElementById('lalRatioPct').value || 1)
        })
      });
      out.textContent = JSON.stringify(await res.json(), null, 2);
      await loadCustomAudiences();
    }

    async function sendTestCapi() {
      const out = document.getElementById('capiOut');
      out.style.display = 'block';
      out.textContent = 'Mengirim event server-side SHA-256 ke Meta CAPI...';
      const res = await fetch('/api/conversions/capi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
        body: JSON.stringify({
          eventName: document.getElementById('capiEvent').value,
          value: Number(document.getElementById('capiValue').value || 0),
          email: document.getElementById('capiEmail').value,
          testEventCode: document.getElementById('capiTestCode').value.trim(),
          sourceUrl: document.getElementById('destUrl').value
        })
      });
      out.textContent = JSON.stringify(await res.json(), null, 2);
    }

    async function loadRules() {
      const res = await fetch('/api/ads/pro/rules');
      const data = await res.json();
      const r = data.rules || {};
      if (r.maxZeroConvSpend !== undefined) document.getElementById('ruleMaxSpend').value = r.maxZeroConvSpend;
      if (r.minRoas !== undefined) document.getElementById('ruleMinRoas').value = r.minRoas;
      if (r.scaleRoas !== undefined) document.getElementById('ruleScaleRoas').value = r.scaleRoas;
      if (r.maxFatigueFrequency !== undefined) document.getElementById('ruleMaxFreq').value = r.maxFatigueFrequency;
      if (r.minCtrPct !== undefined) document.getElementById('ruleMinCtr').value = r.minCtrPct;
      if (r.minThumbstopPct !== undefined) document.getElementById('ruleMinThumb').value = r.minThumbstopPct;
      document.getElementById('rulesOut').textContent = JSON.stringify(data, null, 2);
    }

    async function saveRules() {
      const payload = {
        maxZeroConvSpend: Number(document.getElementById('ruleMaxSpend').value || 15),
        minRoas: Number(document.getElementById('ruleMinRoas').value || 1.2),
        scaleRoas: Number(document.getElementById('ruleScaleRoas').value || 2.8),
        maxFatigueFrequency: Number(document.getElementById('ruleMaxFreq').value || 3.2),
        minCtrPct: Number(document.getElementById('ruleMinCtr').value || 0.9),
        minThumbstopPct: Number(document.getElementById('ruleMinThumb').value || 28)
      };
      const res = await fetch('/api/ads/pro/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
        body: JSON.stringify(payload)
      });
      document.getElementById('rulesOut').textContent = JSON.stringify(await res.json(), null, 2);
    }

    async function runLiveGuardrailNow() {
      document.getElementById('rulesOut').textContent = 'Menarik insights dari Meta Marketing API & mengevaluasi rules...';
      const res = await fetch('/api/ads/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
        body: '{}'
      });
      document.getElementById('rulesOut').textContent = JSON.stringify(await res.json(), null, 2);
    }

    async function runUnitEcon() {
      const res = await fetch('/api/ads/pro/unit-economics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
        body: JSON.stringify({
          aovIdr: Number(document.getElementById('ecAov').value || 150000),
          cogsIdr: Number(document.getElementById('ecCogs').value || 0),
          gatewayFeePct: Number(document.getElementById('ecFee').value || 0.7),
          targetNetMarginPct: Number(document.getElementById('ecMargin').value || 25),
          dailyBudgetIdr: Number(document.getElementById('ecBudget').value || 300000),
          estimatedCpcIdr: Number(document.getElementById('ecCpc').value || 1500),
          conversionRatePct: Number(document.getElementById('ecCvr').value || 3.5)
        })
      });
      const d = await res.json();
      lastEconResult = d;
      const u = d.unitEconomics || {};
      const p = d.projections || {};
      document.getElementById('econKpis').innerHTML =
        '<div class="kpi"><div class="k-lbl">Break-Even ROAS</div><div class="k-val" style="color:#fbbf24">' + u.breakEvenRoas + 'x</div></div>' +
        '<div class="kpi"><div class="k-lbl">Break-Even CPA Max</div><div class="k-val">Rp ' + Number(u.breakEvenCpaIdr || 0).toLocaleString('id-ID') + '</div></div>' +
        '<div class="kpi"><div class="k-lbl">Target Cost Cap Pro</div><div class="k-val" style="color:#10b981">Rp ' + Number(u.recommendedMetaCostCapIdr || 0).toLocaleString('id-ID') + '</div></div>' +
        '<div class="kpi"><div class="k-lbl">Target ROAS Profit</div><div class="k-val">' + u.targetRoas + 'x</div></div>' +
        '<div class="kpi"><div class="k-lbl">Blended MER</div><div class="k-val">' + u.blendedMer + 'x</div></div>' +
        '<div class="kpi"><div class="k-lbl">Proyeksi Net / Bulan</div><div class="k-val" style="color:' + (p.projectedMonthlyNetProfitIdr >= 0 ? '#10b981' : '#ef4444') + '">Rp ' + Number(p.projectedMonthlyNetProfitIdr || 0).toLocaleString('id-ID') + '</div></div>';
    }

    function applyEconToTab1() {
      if (!lastEconResult) return;
      document.getElementById('dailyBudget').value = lastEconResult.inputs.dailyBudgetIdr;
      document.getElementById('bidAmountIdr').value = lastEconResult.unitEconomics.recommendedMetaCostCapIdr;
      document.getElementById('minRoasFloor').value = lastEconResult.unitEconomics.targetRoas;
      document.getElementById('bidStrategy').value = 'COST_CAP';
      openTab('tab1', document.querySelector('.tab-btn'));
    }

    async function runPolicyScan() {
      const res = await fetch('/api/ads/pro/policy-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
        body: JSON.stringify({
          headline: document.getElementById('polHeadline').value,
          primaryText: document.getElementById('polBody').value,
          destinationUrl: document.getElementById('destUrl').value
        })
      });
      const d = await res.json();
      lastSafeRewrite = d.safeRewrite || null;
      document.getElementById('polOut').textContent = JSON.stringify(d, null, 2);
    }

    function applySafeCopyToTab1() {
      if (!lastSafeRewrite) return;
      if (lastSafeRewrite.headline) document.getElementById('headline').value = lastSafeRewrite.headline;
      if (lastSafeRewrite.primaryText) document.getElementById('primaryText').value = lastSafeRewrite.primaryText;
      syncTextPreview();
      openTab('tab1', document.querySelector('.tab-btn'));
    }

    async function runCompetitorSpy() {
      document.getElementById('spyOut').textContent = 'Memindai SERP OpenSERP + SearXNG + Crawl4AI kompetitor...';
      const res = await fetch('/api/ads/pro/competitor-spy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
        body: JSON.stringify({
          keyword: document.getElementById('spyKw').value,
          brandDomain: document.getElementById('brandDomain').value
        })
      });
      document.getElementById('spyOut').textContent = JSON.stringify(await res.json(), null, 2);
    }

    async function generateMultiPack() {
      document.getElementById('packOut').textContent = 'Menyusun paket Google PMax (15 headline), Meta DCO, dan TikTok Spark...';
      const res = await fetch('/api/ads/pro/multichannel-pack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
        body: JSON.stringify({
          brandDomain: document.getElementById('brandDomain').value,
          campaignName: document.getElementById('campaignName').value,
          headline: document.getElementById('headline').value,
          primaryText: document.getElementById('primaryText').value,
          destinationUrl: document.getElementById('destUrl').value,
          keyword: document.getElementById('spyKw').value
        })
      });
      document.getElementById('packOut').textContent = JSON.stringify(await res.json(), null, 2);
    }

    function toggleMetaForm() {
      const f = document.getElementById('metaConfigForm');
      f.style.display = f.style.display === 'none' ? 'block' : 'none';
    }

    async function checkMetaStatus() {
      try {
        const res = await fetch('/api/meta/status');
        const m = await res.json();
        const el = document.getElementById('metaStatusLine');
        if (m.connected) {
          document.getElementById('metaConfigForm').style.display = 'none';
          const idName = m.checks?.identity?.name || m.checks?.identity?.id || 'Verified';
          const pageInfo = m.pageId ? (' • Page: ' + (m.checks?.page?.name || m.pageId) + ' (' + m.pageId + ')') : '';
          const acctInfo = m.adAccountId ? (' • Ads: ' + (m.checks?.adAccount?.name || m.adAccountId) + ' (' + m.adAccountId + ')') : '';
          el.innerHTML = '<span style="color:#10b981;font-weight:700">TERHUBUNG LIVE (200 OK)</span> — Akun: ' + idName + pageInfo + acctInfo;
        } else {
          document.getElementById('metaConfigForm').style.display = 'block';
          el.innerHTML = '<span style="color:#f59e0b;font-weight:700">BELUM TERHUBUNG KE AKUN META ANDA</span> — Isi form atau buka <a href="/connect-meta">/connect-meta</a>.';
        }

        const pSel = document.getElementById('targetPageId');
        if (pSel) {
          const pages = m.availablePages || [];
          pSel.innerHTML = pages.length
            ? pages.map(p => '<option value="' + p.id + '"' + (p.id === m.pageId ? ' selected' : '') + '>' + p.name + ' (' + p.id + ')' + (p.igUsername ? ' • IG @' + p.igUsername : '') + '</option>').join('')
            : (m.pageId ? '<option value="' + m.pageId + '" selected>' + (m.checks?.page?.name || m.pageId) + ' (' + m.pageId + ')</option>' : '<option value="">Belum ada Page</option>');
        }

        const aSel = document.getElementById('targetAdAccountId');
        if (aSel) {
          const accts = m.availableAdAccounts || [];
          aSel.innerHTML = accts.length
            ? accts.map(a => '<option value="' + a.id + '"' + (a.id === m.adAccountId ? ' selected' : '') + '>' + a.name + ' (' + a.id + ' • ' + (a.currency || 'IDR') + (Number(a.accountStatus) === 1 ? ' • AKTIF' : ' • status ' + a.accountStatus) + ')</option>').join('')
            : (m.adAccountId ? '<option value="' + m.adAccountId + '" selected>' + (m.checks?.adAccount?.name || m.adAccountId) + ' (' + m.adAccountId + ')</option>' : '<option value="">Belum ada Ad Account</option>');
        }

        if (m.pageId && !document.getElementById('metaPageId').value) document.getElementById('metaPageId').value = m.pageId;
        if (m.adAccountId && !document.getElementById('metaAdAccountId').value) document.getElementById('metaAdAccountId').value = m.adAccountId;
      } catch (e) {
        document.getElementById('metaStatusLine').textContent = 'Gagal memuat status Meta: ' + e.message;
      }
    }

    async function saveMetaConnection() {
      const out = document.getElementById('metaVerifyOut');
      out.style.display = 'block';
      out.textContent = 'Memverifikasi token langsung ke https://graph.facebook.com/v25.0/me ...';
      const parts = document.getElementById('metaIgAndPixel').value.split(',').map(s => s.trim());
      const res = await fetch('/api/meta/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
        body: JSON.stringify({
          metaAccessToken: document.getElementById('metaToken').value.trim(),
          metaPageId: document.getElementById('metaPageId').value.trim(),
          metaAdAccountId: document.getElementById('metaAdAccountId').value.trim(),
          metaIgUserId: parts[0] || '',
          metaPixelId: parts[1] || ''
        })
      });
      out.textContent = JSON.stringify(await res.json(), null, 2);
      await checkMetaStatus();
    }

    checkMetaStatus();
    loadCampaigns();
  </script>
</body>
</html>`;
}
