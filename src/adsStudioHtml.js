export function renderAdsStudioHtml(config, studioToken = "") {
  const MUSE_1B_CAPTION = [
    "\u{1F30A} KENALAN DENGAN MUSE DEEPOCEAN \u2014 AI TANPA BATAS! \u{1F916}",
    "",
    "Butuh asisten AI untuk membantu ide, riset, analisis, dan kreativitas?",
    "",
    "\u2728 MUSE AI ACCOUNT",
    "\u{1F381} 1B TOKEN FREE",
    "",
    "\u{1F525} DEEPOCEAN UNCENSORED AI",
    "\u267E\uFE0F Unlimited AI Experience",
    "",
    "Jelajahi pengalaman AI yang lebih fleksibel untuk kebutuhan produktivitas, eksplorasi ide, dan berbagai aktivitas kreatif.",
    "",
    "\u{1F680} MULAI SEKARANG!",
    "",
    "\u{1F4F2} Telegram Bot:",
    "\u{1F449} https://t.me/muse_deepoceanbot",
    "",
    "\u{1F310} Website Resmi:",
    "\u{1F449} https://muse.deepocean.studio/",
    "",
    "MUSE DEEPOCEAN",
    "Explore \u2022 Analyze \u2022 Create \u2022 Automate",
    "",
    "#MuseAI #DeepOceanAI #MuseDeepOcean #AIIndonesia #ArtificialIntelligence #AIUnlimited #UncensoredAI #TelegramAIBot #AIAccount #TeknologiAI #ToolsAI #AsistenAI #AIGratis #DigitalTools #ProduktivitasDigital",
  ].join("\n");

  const DAFTARMITRA_CAPTION = [
    "\u{1F680} MAU JADI MITRA DRIVER ONLINE? MULAI LANGKAHMU DI SINI!",
    "",
    "Punya kendaraan dan ingin bergabung menjadi mitra driver online? \u{1F3CD}\uFE0F\u{1F697}",
    "",
    "Sekarang kamu bisa menemukan informasi dan panduan pendaftaran mitra driver melalui DAFTARMITRA.CO!",
    "",
    "\u2728 PILIH PLATFORM FAVORITMU:",
    "\u{1F7E2} GOJEK",
    "\u{1F7E2} GRAB",
    "\u{1F7E1} MAXIM",
    "\u{1F7E0} SHOPEEFOOD",
    "\u{1F69A} LALAMOVE",
    "",
    "\u{1F4CC} APA YANG BISA KAMU TEMUKAN?",
    "\u2705 Informasi pendaftaran mitra driver",
    "\u2705 Panduan persyaratan pendaftaran",
    "\u2705 Langkah-langkah pendaftaran",
    "\u2705 Informasi berbagai platform transportasi dan layanan online",
    "",
    "\u{1F310} KUNJUNGI SEKARANG:",
    "\u{1F525} https://daftarmitra.co",
    "",
    "Jangan bingung mencari informasi pendaftaran. Mulai dari satu portal, temukan panduan sesuai platform pilihanmu!",
    "",
    "DAFTARMITRA.CO",
    "Temukan Informasinya, Mulai Langkahnya!",
    "",
    "Catatan: Persyaratan, proses seleksi, dan penerimaan mitra mengikuti ketentuan masing-masing platform.",
    "",
    "#DaftarMitra #DaftarMitraCo #MitraDriver #PendaftaranMitraDriver #DaftarDriverOnline #Gojek #Grab #Maxim #ShopeeFood #Lalamove #DriverOnlineIndonesia #MitraPengemudi #InfoPendaftaranDriver",
  ].join("\n");

  const EMOJI_MAP_JSON = JSON.stringify({
    ":ocean:": "\u{1F30A}",
    ":robot:": "\u{1F916}",
    ":sparkles:": "\u2728",
    ":gift:": "\u{1F381}",
    ":fire:": "\u{1F525}",
    ":infinity:": "\u267E\uFE0F",
    ":rocket:": "\u{1F680}",
    ":calling:": "\u{1F4F2}",
    ":point_right:": "\u{1F449}",
    ":globe_with_meridians:": "\u{1F310}",
  });

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Enterprise Pro Ads Studio v7.0 — DeepOcean Muse &amp; DaftarMitra ID</title>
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
      background: var(--bg); color: var(--text); line-height: 1.5; padding: 22px 18px 80px;
    }
    .wrap { max-width: 1280px; margin: 0 auto; }
    header {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
      gap: 14px; padding-bottom: 16px; border-bottom: 1px solid var(--border); margin-bottom: 16px;
    }
    .badge {
      display: inline-block; padding: 4px 11px; border-radius: 999px; font-size: 11px; font-weight: 700;
      background: rgba(16,185,129,0.15); color: var(--accent); border: 1px solid rgba(16,185,129,0.35);
    }
    h1 { font-size: 22px; margin-top: 6px; }
    .sub { color: var(--muted); font-size: 12.5px; }
    .alert-bar {
      display: none; padding: 14px 18px; border-radius: 12px; margin-bottom: 16px;
      background: rgba(245,158,11,0.14); border: 1px solid rgba(245,158,11,0.55); color: #fde68a;
    }
    .tabs {
      display: flex; flex-wrap: wrap; gap: 7px; margin-bottom: 18px;
      border-bottom: 1px solid var(--border); padding-bottom: 12px;
    }
    .tab-btn {
      background: #0d1320; color: var(--muted); border: 1px solid var(--border);
      padding: 8px 12px; border-radius: 9px; font-size: 12.5px; font-weight: 600; cursor: pointer;
    }
    .tab-btn.active {
      background: rgba(16,185,129,0.18); color: #6ee7b7; border-color: var(--accent);
    }
    .tab-pane { display: none; }
    .tab-pane.active { display: block; }
    .layout { display: grid; grid-template-columns: 1.22fr 0.78fr; gap: 18px; margin-bottom: 22px; }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    @media (max-width: 900px) { .layout, .grid2, .grid3 { grid-template-columns: 1fr; } }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 18px; margin-bottom: 18px; }
    .card h2 { font-size: 16px; margin-bottom: 11px; }
    label { display: block; font-size: 11.5px; font-weight: 600; color: var(--muted); margin-bottom: 4px; }
    input, select, textarea {
      width: 100%; background: var(--subcard); border: 1px solid var(--border); color: var(--text);
      padding: 8px 10px; border-radius: 8px; font-size: 12.5px; margin-bottom: 11px;
    }
    textarea { min-height: 74px; resize: vertical; }
    .dropzone {
      border: 2px dashed #334155; border-radius: 12px; padding: 16px; text-align: center;
      cursor: pointer; background: var(--subcard); margin-bottom: 13px;
    }
    .dropzone:hover { border-color: var(--accent); }
    .channels { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
    .chip {
      display: inline-flex; align-items: center; gap: 6px; background: var(--subcard); border: 1px solid var(--border);
      padding: 5px 10px; border-radius: 8px; font-size: 12px; cursor: pointer;
    }
    .chip input { width: auto; margin: 0; }
    .tag-pill {
      display: inline-flex; align-items: center; gap: 6px; background: rgba(6,182,212,0.16);
      border: 1px solid rgba(6,182,212,0.4); color: #67e8f9;
      padding: 4px 9px; border-radius: 999px; font-size: 11.5px; margin: 3px 4px 3px 0; cursor: pointer;
    }
    .btn {
      background: var(--accent); color: #03150e; font-weight: 700; border: none;
      padding: 9px 15px; border-radius: 8px; cursor: pointer; font-size: 13px;
    }
    .btn-cyan {
      background: #0ea5e9; color: #02131d; font-weight: 700; border: none;
      padding: 8px 13px; border-radius: 8px; cursor: pointer; font-size: 12.5px; text-decoration: none; display: inline-block;
    }
    .btn-sec {
      background: #1e293b; color: var(--text); font-weight: 600; border: 1px solid #334155;
      padding: 6px 11px; border-radius: 7px; cursor: pointer; font-size: 12px; text-decoration: none; display: inline-block;
    }
    .btn-warn { background: #78350f; color: #fde68a; border: 1px solid #f59e0b; padding: 6px 10px; border-radius: 7px; font-size: 11.5px; cursor: pointer; font-weight: 700; }
    .preview-box {
      background: #080b13; border: 1px solid var(--border); border-radius: 12px; padding: 12px;
      min-height: 200px; display: flex; flex-direction: column; justify-content: center; align-items: center;
    }
    .preview-box img, .preview-box video { max-width: 100%; max-height: 270px; border-radius: 8px; }
    .gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); gap: 14px; }
    .ad-item { background: #0b101b; border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
    .ad-media { height: 160px; background: #05080e; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .ad-media img, .ad-media video { width: 100%; height: 100%; object-fit: cover; }
    .ad-body { padding: 12px; font-size: 12px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px; margin: 12px 0; }
    .kpi { background: var(--subcard); border: 1px solid var(--border); border-radius: 10px; padding: 11px; }
    .kpi .k-lbl { font-size: 11px; color: var(--muted); text-transform: uppercase; }
    .kpi .k-val { font-size: 17px; font-weight: 800; margin-top: 3px; color: #fff; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 10px; }
    th, td { text-align: left; padding: 8px 7px; border-bottom: 1px solid var(--border); vertical-align: top; }
    th { color: var(--muted); font-size: 11px; text-transform: uppercase; }
    a { color: var(--cyan); text-decoration: none; }
    a:hover { text-decoration: underline; }
    pre {
      background: #05080f; border: 1px solid var(--border); border-radius: 8px;
      padding: 10px; font-size: 11.5px; overflow-x: auto; margin-top: 10px; color: #cbd5e1; max-height: 300px;
    }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <span class="badge">v7.0 COMPLETE ENTERPRISE SUITE • ADV-VIDEO + CAROUSEL + CTWA + BREAKDOWNS + SPEND CAP + ADRULES + CSV</span>
        <h1>Upload Materi Iklan &amp; Pusat Kendali Media Buying Pro (100% Lengkap)</h1>
        <p class="sub">Ekosistem penuh: Single/Video (/advideos) &amp; Carousel, Placement Guard, CTWA WhatsApp, Estimasi Jangkauan, Hierarchy Bulk Action, Breakdown 4-Dimensi, Spend Cap Recovery, Custom Audiences/LAL, Meta AdRules Server-Side, ROAS Simulator, Policy Scanner, Ad Spy &amp; Bulk CSV Export.</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <a href="/" class="btn-sec">&larr; Command Center</a>
        <button class="btn-sec" onclick="fillPreset('muse')">Template DeepOcean Muse</button>
        <button class="btn-sec" onclick="fillPreset('mitra')">Template DaftarMitra ID</button>
      </div>
    </header>

    <div id="spendCapBanner" class="alert-bar"></div>

    <div class="card" style="border-color:#1e3a5f">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px">
        <div>
          <h2 style="margin:0">Status &amp; Koneksi Live Meta Graph + Ads Manager API (v25.0)</h2>
          <p class="sub" id="metaStatusLine">Memeriksa status koneksi ke graph.facebook.com/v25.0...</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <a href="/connect-meta" class="btn-cyan">Wizard Koneksi Meta (/connect-meta) &rarr;</a>
          <button class="btn-sec" onclick="toggleMetaForm()">Form Token Cepat</button>
        </div>
      </div>
      <div id="metaConfigForm" style="display:none;padding-top:12px;margin-top:12px;border-top:1px solid var(--border)">
        <div class="grid2">
          <div><label>Meta Access Token (EAA...)</label><input id="metaToken" type="password" placeholder="EAA..." /></div>
          <div><label>Facebook Page ID</label><input id="metaPageId" placeholder="110158901669453" /></div>
          <div><label>Meta Ad Account ID (act_...)</label><input id="metaAdAccountId" placeholder="act_280461059406312" /></div>
          <div><label>IG User ID &amp; Pixel ID</label><input id="metaIgAndPixel" placeholder=", 651190968690014" /></div>
        </div>
        <button class="btn" onclick="saveMetaConnection()">Simpan &amp; Verifikasi Live ke Meta v25.0</button>
        <pre id="metaVerifyOut" style="display:none"></pre>
      </div>
    </div>

    <div class="tabs">
      <button class="tab-btn active" onclick="openTab('tab1', this)">1. Peluncur Pro &amp; Carousel</button>
      <button class="tab-btn" onclick="openTab('tab2', this); loadLiveHierarchy();">2. Ads Manager Hierarchy</button>
      <button class="tab-btn" onclick="openTab('tab3', this); loadBreakdown('placement');">3. Breakdown Analytics</button>
      <button class="tab-btn" onclick="openTab('tab4', this); loadAccountDiagnostics();">4. Billing &amp; Spend Cap</button>
      <button class="tab-btn" onclick="openTab('tab5', this); loadCustomAudiences();">5. Audiences, LAL &amp; CAPI</button>
      <button class="tab-btn" onclick="openTab('tab6', this); loadRulesTab();">6. Guardrail &amp; Meta Rules</button>
      <button class="tab-btn" onclick="openTab('tab7', this); runUnitEcon();">7. ROAS Calc &amp; Policy Scan</button>
      <button class="tab-btn" onclick="openTab('tab8', this)">8. Ad Spy &amp; Export CSV</button>
    </div>

    <!-- TAB 1: PRO LAUNCHER + CAROUSEL + VIDEO + PLACEMENT + CTWA + REACH ESTIMATE -->
    <div id="tab1" class="tab-pane active">
      <div class="layout">
        <div class="card">
          <h2>Peluncur Kampanye Pro (Single / Video / Multi-Card Carousel / DCO)</h2>
          <div class="dropzone" onclick="document.getElementById('fileInput').click()">
            <p id="fileLabel" style="font-weight:600;color:#e2e8f0">Klik pilih Gambar (.png/.jpg/.webp) atau Video Reels/Ads (.mp4)</p>
            <p class="sub">Upload otomatis ke MinIO S3 CDN + Meta /adimages atau /advideos API v25.0</p>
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
            <div><label>Nama Kampanye</label><input id="campaignName" value="Muse DeepOcean - 1B Token Free AI Account" /></div>
            <div><label>Facebook Page Tujuan</label><select id="targetPageId"><option value="">-- Memuat Page --</option></select></div>
            <div><label>Meta Ad Account</label><select id="targetAdAccountId"><option value="">-- Memuat Ad Account --</option></select></div>
          </div>

          <div class="grid3">
            <div>
              <label>ODAX Objective</label>
              <select id="odaxObjective">
                <option value="OUTCOME_SALES">OUTCOME_SALES (Purchase)</option>
                <option value="OUTCOME_LEADS">OUTCOME_LEADS (Leads / Form)</option>
                <option value="OUTCOME_TRAFFIC" selected>OUTCOME_TRAFFIC (Klik Link)</option>
                <option value="OUTCOME_ENGAGEMENT">OUTCOME_ENGAGEMENT (Interaksi)</option>
                <option value="OUTCOME_AWARENESS">OUTCOME_AWARENESS (Reach)</option>
              </select>
            </div>
            <div>
              <label>Format Kreatif &amp; Placement</label>
              <select id="adFormat" onchange="toggleCarouselBox()">
                <option value="SINGLE_MEDIA">Single Image / Video (/advideos)</option>
                <option value="CAROUSEL">Multi-Card Carousel (2-10 Kartu)</option>
              </select>
            </div>
            <div>
              <label>Filter Penempatan (Placements)</label>
              <select id="placementPreset">
                <option value="ADVANTAGE_PLUS">Advantage+ Placements (Semua)</option>
                <option value="FEEDS_NO_AUDIENCE_NETWORK">Feeds + Reels (Blokir Audience Network)</option>
                <option value="REELS_STORIES_ONLY">IG &amp; FB Reels / Stories Only</option>
              </select>
            </div>
          </div>

          <div class="grid3">
            <div>
              <label>Struktur Budget</label>
              <select id="budgetMode"><option value="ABO">ABO (AdSet Budget)</option><option value="CBO">CBO (Campaign Budget)</option></select>
            </div>
            <div><label>Budget Harian (IDR)</label><input id="dailyBudget" type="number" value="150000" /></div>
            <div>
              <label>Strategi Bidding Meta</label>
              <select id="bidStrategy">
                <option value="LOWEST_COST_WITHOUT_CAP">Lowest Cost</option>
                <option value="COST_CAP">Cost Cap (Target CPA)</option>
                <option value="BID_CAP">Bid Cap (Max Lelang)</option>
                <option value="LOWEST_COST_WITH_MIN_ROAS">Min ROAS Goal</option>
              </select>
            </div>
          </div>

          <div class="grid3">
            <div><label>Cost Cap / Bid Cap (IDR)</label><input id="bidAmountIdr" type="number" value="25000" /></div>
            <div><label>Min ROAS Floor (x)</label><input id="minRoasFloor" type="number" step="0.1" value="2.5" /></div>
            <div>
              <label>Status Awal Ads Manager</label>
              <select id="metaAdStatus"><option value="PAUSED">PAUSED — Draft Aman</option><option value="ACTIVE">ACTIVE — Langsung Tayang</option></select>
            </div>
          </div>

          <div class="grid3">
            <div>
              <label>Event Konversi Pixel</label>
              <select id="conversionEvent"><option value="PURCHASE">PURCHASE</option><option value="LEAD">LEAD</option><option value="COMPLETE_REGISTRATION">COMPLETE_REGISTRATION</option></select>
            </div>
            <div>
              <label>Tombol CTA</label>
              <select id="ctaBtn"><option value="SHOP_NOW">SHOP_NOW</option><option value="SIGN_UP">SIGN_UP</option><option value="LEARN_MORE" selected>LEARN_MORE</option><option value="WHATSAPP_MESSAGE">WHATSAPP_MESSAGE</option></select>
            </div>
            <div><label>URL Tujuan (Utama)</label><input id="destUrl" value="https://muse.deepocean.studio/" /></div>
          </div>

          <div style="background:var(--subcard);border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:12px">
            <label class="chip" style="margin-bottom:8px"><input id="useWhatsappLink" type="checkbox" /> Click-to-WhatsApp (CTWA) Deep Link — Arahkan tombol iklan langsung ke Chat WhatsApp</label>
            <div class="grid2">
              <div><label>No WhatsApp Tujuan (contoh: 628123456789)</label><input id="whatsappNumber" placeholder="628..." /></div>
              <div><label>Pesan Pembuka Otomatis di WA</label><input id="whatsappPrefill" value="Halo admin, saya tertarik dengan promo di iklan" /></div>
            </div>
          </div>

          <div id="carouselBox" style="display:none;background:var(--subcard);border:1px solid var(--cyan);border-radius:10px;padding:12px;margin-bottom:12px">
            <label style="color:#67e8f9">Kartu Multi-Card Carousel (JSON Array atau Tambah Kartu — 1 Gambar Utama + URL Gambar Tiap Kartu)</label>
            <div class="grid2">
              <div><label>Kartu 1 Headline</label><input id="cCard1Title" value="Akses ChatGPT &amp; Claude < 15s" /></div>
              <div><label>Kartu 1 Deskripsi</label><input id="cCard1Desc" value="Bayar instan pakai QRIS &amp; USDT" /></div>
              <div><label>Kartu 2 Headline</label><input id="cCard2Title" value="Canva Pro &amp; YouTube Premium" /></div>
              <div><label>Kartu 2 Deskripsi</label><input id="cCard2Desc" value="Garansi aktif 24/7 + Reseller API" /></div>
              <div><label>Kartu 3 Headline</label><input id="cCard3Title" value="Hemat Hingga 60% Biaya SaaS" /></div>
              <div><label>Kartu 3 Deskripsi</label><input id="cCard3Desc" value="Tanpa kartu kredit internasional" /></div>
            </div>
          </div>

          <div style="background:var(--subcard);border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:12px">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
              <label style="color:#67e8f9;margin:0">Pro Audience, Interest Search &amp; Pre-Launch Reach Estimator</label>
              <button class="btn-sec" onclick="estimateReachNow()">Estimasi Jangkauan Meta (delivery_estimate)</button>
            </div>
            <div class="grid3">
              <div><label>Usia Min</label><input id="ageMin" type="number" value="18" /></div>
              <div><label>Usia Max</label><input id="ageMax" type="number" value="55" /></div>
              <div><label>Gender</label><select id="genderSelect"><option value="all">Semua</option><option value="male">Pria</option><option value="female">Wanita</option></select></div>
            </div>
            <label class="chip" style="margin-bottom:8px"><input id="advAudience" type="checkbox" checked /> Advantage+ Audience ON</label>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <select id="targetSearchType" style="max-width:150px;margin-bottom:6px"><option value="interest">Minat</option><option value="city">Kota ID</option></select>
              <input id="targetQuery" placeholder="Cari minat atau kota..." style="flex:1;margin-bottom:6px" />
              <button class="btn-cyan" style="margin-bottom:6px" onclick="searchMetaTarget()">Cari Meta</button>
            </div>
            <div id="targetResults" style="margin-top:4px"></div>
            <div id="selectedTargetChips" class="sub" style="margin-top:4px">Default: Seluruh Indonesia Broad.</div>
            <pre id="reachEstOut" style="display:none"></pre>
          </div>

          <label>Channel Distribusi Otomatis</label>
          <div class="channels">
            <label class="chip"><input type="checkbox" class="ch" value="meta_paid_ads" checked /> Meta Paid Ads (FB/IG)</label>
            <label class="chip"><input type="checkbox" class="ch" value="fb_ig_organic" checked /> FB &amp; IG Feed/Reels</label>
            <label class="chip"><input type="checkbox" class="ch" value="tiktok_ads" /> TikTok Spark Queue</label>
            <label class="chip"><input type="checkbox" class="ch" value="google_pmax" /> Google PMax Queue</label>
          </div>

          <label>Headline Utama (Maks 40 Kar)</label>
          <input id="headline" value="MUSE AI ACCOUNT \u2014 1B TOKEN FREE" />
          <label class="chip" style="margin-bottom:8px"><input id="preserveExactCaption" type="checkbox" checked /> Pertahankan Format Baris, Emoji, Link &amp; Hashtag Persis Sesuai Caption</label>
          <label>Teks Utama Iklan</label>
          <textarea id="primaryText" style="min-height:210px">${MUSE_1B_CAPTION}</textarea>

          <div style="background:var(--subcard);border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:12px">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px">
              <label class="chip" style="margin:0"><input id="dcoEnabled" type="checkbox" /> Aktifkan Dynamic Creative DCO (Multi-Headline &amp; Hook)</label>
              <button class="btn-sec" onclick="autoFillDcoVariants()">Auto-Generate 5 Hooks DCO</button>
            </div>
            <div class="grid2">
              <div><label>Variasi Headline (1/baris)</label><textarea id="headlineVariants"></textarea></div>
              <div><label>Variasi Hook Teks (1/baris)</label><textarea id="primaryTextVariants"></textarea></div>
            </div>
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button class="btn-cyan" onclick="preflightCheckTab1()">Cek Kebijakan Meta/TikTok</button>
            <button class="btn" id="submitBtn" style="flex:1" onclick="uploadAndLaunch()">Upload S3 &amp; Luncurkan Kampanye Pro</button>
          </div>
          <pre id="uploadResult">Belum ada upload baru pada sesi ini.</pre>
        </div>

        <div>
          <div class="card">
            <h2>Live Preview Iklan</h2>
            <div class="preview-box" id="previewBox"><p class="sub">Pilih gambar/video di kiri.</p></div>
            <div style="margin-top:10px;padding:11px;background:var(--subcard);border-radius:10px;border:1px solid var(--border)">
              <div style="font-size:11px;color:var(--accent);font-weight:700" id="prevDomain">MUSE.DEEPOCEAN.STUDIO</div>
              <div style="font-size:14px;font-weight:700;margin:4px 0" id="prevHeadline">MUSE AI ACCOUNT \u2014 1B TOKEN FREE</div>
              <div style="font-size:12px;color:#cbd5e1;white-space:pre-line" id="prevBody">${MUSE_1B_CAPTION}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
          <h2 style="margin:0">Galeri Kreatif Cloud (MinIO S3 + Postgres)</h2>
          <button class="btn-sec" onclick="loadCampaigns()">Refresh Galeri</button>
        </div>
        <div class="gallery" id="adGallery"><p class="sub">Memuat daftar kampanye...</p></div>
      </div>
    </div>

    <!-- TAB 2: LIVE HIERARCHY (CAMPAIGNS / ADSETS / ADS) + BULK ACTIONS -->
    <div id="tab2" class="tab-pane">
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px">
          <div>
            <h2 style="margin:0">Live Meta Ads Manager Control Tower (Campaigns &rarr; AdSets &rarr; Ads)</h2>
            <p class="sub">Lihat seluruh level + thumbnail kreatif, atau centang beberapa baris untuk Bulk Pause / Activate / +15%.</p>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <select id="hierarchyLevel" style="width:auto;margin:0" onchange="loadLiveHierarchy()">
              <option value="campaigns">Level: Campaigns (25 Terbaru)</option>
              <option value="adsets">Level: Ad Sets</option>
              <option value="ads">Level: Ads &amp; Thumbnails</option>
            </select>
            <button class="btn-cyan" onclick="loadLiveHierarchy()">Refresh Live</button>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
          <button class="btn-sec" onclick="runBulkAction('PAUSE')">Bulk Pause Terpilih</button>
          <button class="btn-sec" onclick="runBulkAction('ACTIVATE')">Bulk Aktifkan Terpilih</button>
          <button class="btn-sec" onclick="runBulkAction('SCALE_PLUS_15')">Bulk Scale +15%</button>
          <button class="btn-warn" onclick="runBulkAction('TRIM_MINUS_20')">Bulk Trim -20%</button>
        </div>
        <div id="liveCampaignsTable"><p class="sub">Memuat hierarchy Meta Ads Manager...</p></div>
        <pre id="liveMutationOut" style="display:none"></pre>
      </div>
    </div>

    <!-- TAB 3: 4-DIMENSION BREAKDOWN ANALYTICS -->
    <div id="tab3" class="tab-pane">
      <div class="card">
        <h2>Analitik Breakdown Granular Meta Ads (CTR, CPC, Spend, Conversions)</h2>
        <p class="sub" style="margin-bottom:12px">Temukan placement termurah (FB Reels vs Feed vs IG Story), demografi terbaik, jam puncak konversi, dan provinsi tertinggi.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
          <button class="btn-cyan" onclick="loadBreakdown('placement')">By Placement (FB/IG/Reels/Feed)</button>
          <button class="btn-sec" onclick="loadBreakdown('age_gender')">By Usia &amp; Gender</button>
          <button class="btn-sec" onclick="loadBreakdown('hourly')">By Jam Tayang (Hourly)</button>
          <button class="btn-sec" onclick="loadBreakdown('region')">By Provinsi / Region</button>
        </div>
        <div id="breakdownTableWrap"><p class="sub">Klik dimensi di atas untuk menarik analitik breakdown live...</p></div>
      </div>
    </div>

    <!-- TAB 4: ACCOUNT DIAGNOSTICS & SPEND CAP MANAGER -->
    <div id="tab4" class="tab-pane">
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px">
          <div>
            <h2 style="margin:0">Diagnostik Billing, Status Pembayaran, Pixel &amp; Spend Cap (Semua Ad Account)</h2>
            <p class="sub">Cek otomatis apakah akun iklan terhambat Spend Cap 100%, disable_reason, atau saldo tertunggak.</p>
          </div>
          <button class="btn-cyan" onclick="loadAccountDiagnostics()">Cek Kesehatan 4 Ad Account</button>
        </div>
        <div id="diagTableWrap"><p class="sub">Memuat diagnostik Ad Account...</p></div>
        <pre id="spendCapOut" style="display:none"></pre>
      </div>
    </div>

    <!-- TAB 5: AUDIENCES, LOOKALIKE & CAPI -->
    <div id="tab5" class="tab-pane">
      <div class="grid2">
        <div class="card">
          <h2>Buat Custom Audience &amp; Lookalike (1%-10%)</h2>
          <label>Jenis Audience</label>
          <select id="audKind" onchange="toggleAudFields()">
            <option value="WEBSITE_PIXEL">Website Pixel Retargeting</option>
            <option value="CUSTOMER_LIST">Customer List Upload (Hash SHA-256)</option>
            <option value="LOOKALIKE">Lookalike Audience (Mirip Seed ID)</option>
          </select>
          <label>Nama Audience</label>
          <input id="audName" value="Muse - Website Visitors 30D" />
          <div id="audPixelFields">
            <div class="grid2">
              <div><label>Retensi (1-180 hari)</label><input id="audRetentionDays" type="number" value="30" /></div>
              <div><label>Event Pixel</label><select id="audEventName"><option value="PageView">PageView</option><option value="Purchase">Purchase</option><option value="Lead">Lead</option></select></div>
            </div>
            <label>Filter URL (Opsional)</label><input id="audUrlContains" placeholder="checkout atau mitra" />
          </div>
          <div id="audListFields" style="display:none">
            <label>Daftar Email / No HP (1 per baris, di-hash SHA-256)</label>
            <textarea id="audRawLines" placeholder="buyer1@gmail.com&#10;6281234567890"></textarea>
          </div>
          <div id="audLalFields" style="display:none">
            <label>Seed Custom Audience Asal</label><select id="lalOriginSelect"></select>
            <label>Persentase Lookalike (1%-10%)</label><input id="lalRatioPct" type="number" min="1" max="10" value="1" />
          </div>
          <button class="btn" onclick="createAudienceNow()">Buat Audience di Meta Ads Manager</button>
          <pre id="audCreateOut" style="display:none"></pre>
        </div>

        <div class="card">
          <h2>Server-Side Meta CAPI + Test Events</h2>
          <div class="grid2">
            <div><label>Event</label><select id="capiEvent"><option value="Purchase">Purchase</option><option value="Lead">Lead</option><option value="InitiateCheckout">InitiateCheckout</option></select></div>
            <div><label>Nilai (IDR)</label><input id="capiValue" type="number" value="150000" /></div>
          </div>
          <label>Email Customer (SHA-256)</label><input id="capiEmail" value="buyer.test@muse.deepocean.studio" />
          <label>Events Manager Test Event Code (Opsional)</label><input id="capiTestCode" placeholder="TEST12345" />
          <button class="btn-cyan" onclick="sendTestCapi()">Kirim Event CAPI Live</button>
          <pre id="capiOut" style="display:none"></pre>
        </div>
      </div>
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h2 style="margin:0">Daftar Custom &amp; Lookalike Audiences</h2>
          <button class="btn-sec" onclick="loadCustomAudiences()">Refresh</button>
        </div>
        <pre id="audListOut">Memuat Audiences...</pre>
      </div>
    </div>

    <!-- TAB 6: GUARDRAIL RULES + NATIVE META ADRULES_LIBRARY -->
    <div id="tab6" class="tab-pane">
      <div class="grid2">
        <div class="card">
          <h2>Cloud Postgres Guardrail Rules (+15% Cooldown 24 Jam)</h2>
          <div class="grid2">
            <div><label>Stop-Loss Spend</label><input id="ruleMaxSpend" type="number" value="15" /></div>
            <div><label>Min ROAS Floor</label><input id="ruleMinRoas" type="number" step="0.1" value="1.2" /></div>
            <div><label>Scale ROAS Trigger</label><input id="ruleScaleRoas" type="number" step="0.1" value="2.8" /></div>
            <div><label>Max Frequency</label><input id="ruleMaxFreq" type="number" step="0.1" value="3.2" /></div>
            <div><label>Min CTR (%)</label><input id="ruleMinCtr" type="number" step="0.1" value="0.9" /></div>
            <div><label>Thumbstop Floor (%)</label><input id="ruleMinThumb" type="number" value="28" /></div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn" onclick="saveRules()">Simpan ke Postgres</button>
            <button class="btn-cyan" onclick="runLiveGuardrailNow()">Audit Live Sekarang</button>
          </div>
          <pre id="rulesOut">Memuat rules...</pre>
        </div>

        <div class="card">
          <h2>Native Server-Side Meta AdRules Library (Dieksekusi Meta Tiap 30 Menit)</h2>
          <label>Nama Automated Rule Meta</label><input id="natRuleName" value="Cloud Auto-Pause AdSet Spend > 75rb 0-Purchase" />
          <label>Ambang Spend Hari Ini Sebelum Auto-Pause (IDR)</label><input id="natMinSpend" type="number" value="75000" />
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn" onclick="createNativeMetaRule()">Buat Stop-Loss Rule di Server Meta</button>
            <button class="btn-sec" onclick="loadNativeRules()">Refresh Rules Meta</button>
          </div>
          <pre id="nativeRulesOut">Memuat adrules_library...</pre>
        </div>
      </div>
    </div>

    <!-- TAB 7: BREAK-EVEN ROAS + POLICY SCANNER -->
    <div id="tab7" class="tab-pane">
      <div class="grid2">
        <div class="card">
          <h2>Kalkulator Break-Even ROAS, CPA &amp; Profit</h2>
          <div class="grid2">
            <div><label>AOV (IDR)</label><input id="ecAov" type="number" value="150000" oninput="runUnitEcon()" /></div>
            <div><label>HPP / Modal (IDR)</label><input id="ecCogs" type="number" value="45000" oninput="runUnitEcon()" /></div>
            <div><label>Fee QRIS (%)</label><input id="ecFee" type="number" step="0.1" value="0.7" oninput="runUnitEcon()" /></div>
            <div><label>Target Margin (%)</label><input id="ecMargin" type="number" value="25" oninput="runUnitEcon()" /></div>
            <div><label>Budget/Hari (IDR)</label><input id="ecBudget" type="number" value="300000" oninput="runUnitEcon()" /></div>
            <div><label>Estimasi CPC (IDR)</label><input id="ecCpc" type="number" value="1500" oninput="runUnitEcon()" /></div>
            <div><label>CVR (%)</label><input id="ecCvr" type="number" step="0.1" value="3.5" oninput="runUnitEcon()" /></div>
          </div>
          <div class="kpi-grid" id="econKpis"></div>
          <button class="btn" onclick="applyEconToTab1()">Terapkan Cost Cap &amp; Budget ke Tab 1</button>
        </div>

        <div class="card">
          <h2>Pre-Flight Ad Policy Compliance Scanner</h2>
          <label>Headline</label><input id="polHeadline" value="AKUN AI &amp; STREAMING AKTIF 15 DETIK!!!" />
          <label>Teks Utama</label><textarea id="polBody">Apakah kamu bangkrut bayar langganan mahal? Dijamin 100% untung cek https://muse.deepocean.studio sekarang!!!</textarea>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn-cyan" onclick="runPolicyScan()">Scan Kebijakan Iklan</button>
            <button class="btn" onclick="applySafeCopyToTab1()">Pakai Safe Rewrite ke Tab 1</button>
          </div>
          <pre id="polOut">Klik Scan untuk mengevaluasi kepatuhan 0-100.</pre>
        </div>
      </div>
    </div>

    <!-- TAB 8: COMPETITOR AD SPY (BROWSERLESS/CRAWL4AI) + BULK CSV EXPORT -->
    <div id="tab8" class="tab-pane">
      <div class="card">
        <h2>Competitor Ad Spy &amp; Landing Teardown (OpenSERP + SearXNG + Crawl4AI / Browserless)</h2>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:8px">
          <input id="spyKw" value="beli akun chatgpt plus qris" style="flex:1;margin:0" />
          <button class="btn-cyan" onclick="runCompetitorSpy()">Mata-Matai Kompetitor</button>
        </div>
        <pre id="spyOut">Klik tombol di atas untuk teardown kompetitor &amp; link Meta/Google/TikTok Ad Library.</pre>
      </div>

      <div class="card">
        <h2>Generator Google PMax / TikTok Spark + Export File CSV Siap Import</h2>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px">
          <button class="btn" onclick="generateMultiPack()">Generate Paket JSON Lengkap</button>
          <button class="btn-cyan" onclick="downloadCsv('google_ads_editor')">Download Google Ads Editor (.csv)</button>
          <button class="btn-cyan" onclick="downloadCsv('tiktok_ads')">Download TikTok Ads Bulk (.csv)</button>
        </div>
        <pre id="packOut">Siap mengekspor 15 Headline PMax, Negative Keywords Shield, dan 3 Script Video UGC TikTok.</pre>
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

    const EMOJI_SHORTCODES = ${EMOJI_MAP_JSON};

    function decodeEmojiShortcodes(text) {
      let out = String(text || '');
      Object.keys(EMOJI_SHORTCODES).forEach(k => { out = out.split(k).join(EMOJI_SHORTCODES[k]); });
      return out
        .replace(/\\*\\*([^*\\n]+)\\*\\*/g, '$1')
        .replace(/(^|[\\r\\n\\s])\\*([^*\\r\\n]+)\\*(?=$|[\\r\\n\\s.,;!?])/g, '$1$2');
    }

    function syncTextPreview() {
      document.getElementById('prevDomain').textContent = document.getElementById('brandDomain').value.toUpperCase();
      document.getElementById('prevHeadline').textContent = document.getElementById('headline').value;
      document.getElementById('prevBody').textContent = decodeEmojiShortcodes(document.getElementById('primaryText').value);
    }

    function toggleCarouselBox() {
      document.getElementById('carouselBox').style.display = document.getElementById('adFormat').value === 'CAROUSEL' ? 'block' : 'none';
    }

    function onBrandChange() {
      const b = document.getElementById('brandDomain').value;
      fillPreset(b.includes('daftarmitra') ? 'mitra' : 'muse');
    }

    function fillPreset(kind) {
      if (kind === 'mitra') {
        document.getElementById('brandDomain').value = 'daftarmitra.co';
        document.getElementById('campaignName').value = 'DaftarMitra.co - Pendaftaran Mitra Driver Online';
        document.getElementById('odaxObjective').value = 'OUTCOME_TRAFFIC';
        document.getElementById('conversionEvent').value = 'LEAD';
        document.getElementById('ctaBtn').value = 'SIGN_UP';
        document.getElementById('headline').value = 'DAFTAR JADI MITRA DRIVER ONLINE!';
        document.getElementById('primaryText').value = ${JSON.stringify(DAFTARMITRA_CAPTION)};
        document.getElementById('preserveExactCaption').checked = true;
        document.getElementById('destUrl').value = 'https://daftarmitra.co/';
        document.getElementById('spyKw').value = 'daftar mitra driver gojek grab maxim lalamove';
      } else {
        document.getElementById('brandDomain').value = 'muse.deepocean.studio';
        document.getElementById('campaignName').value = 'Muse DeepOcean - 1B Token Free AI Account';
        document.getElementById('odaxObjective').value = 'OUTCOME_TRAFFIC';
        document.getElementById('conversionEvent').value = 'PURCHASE';
        document.getElementById('ctaBtn').value = 'LEARN_MORE';
        document.getElementById('headline').value = 'MUSE AI ACCOUNT \u2014 1B TOKEN FREE';
        document.getElementById('primaryText').value = ${JSON.stringify(MUSE_1B_CAPTION)};
        document.getElementById('preserveExactCaption').checked = true;
        document.getElementById('destUrl').value = 'https://muse.deepocean.studio/';
        document.getElementById('spyKw').value = 'muse deepocean ai 1b token';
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
      box.innerHTML = '<span class="sub">Mencari di Meta API...</span>';
      const res = await fetch('/api/ads/pro/targeting-search?type=' + encodeURIComponent(type) + '&q=' + encodeURIComponent(q));
      const data = await res.json();
      if (!data.ok || !data.items.length) { box.innerHTML = '<span class="sub">Tidak ditemukan.</span>'; return; }
      window._lastTargetResults = data.items;
      box.innerHTML = data.items.map((it, idx) => '<span class="tag-pill" onclick="addTargetItem(\\'' + type + '\\',' + idx + ')">+ ' + it.name + '</span>').join('');
    }

    function addTargetItem(type, idx) {
      const item = (window._lastTargetResults || [])[idx];
      if (!item) return;
      if (type === 'city') { if (!selectedCities.some(c => c.key === item.key)) selectedCities.push({ key: item.key, name: item.name }); }
      else { if (!selectedInterests.some(i => i.id === item.id)) selectedInterests.push({ id: item.id, name: item.name }); }
      renderTargetChips();
    }

    function removeTargetItem(type, val) {
      if (type === 'city') selectedCities = selectedCities.filter(c => c.key !== val);
      else selectedInterests = selectedInterests.filter(i => i.id !== val);
      renderTargetChips();
    }

    function renderTargetChips() {
      const el = document.getElementById('selectedTargetChips');
      if (!selectedInterests.length && !selectedCities.length) { el.innerHTML = 'Default: Seluruh Indonesia Broad.'; return; }
      el.innerHTML = selectedCities.map(c => '<span class="tag-pill" onclick="removeTargetItem(\\'city\\',\\'' + c.key + '\\')">Kota: ' + c.name + ' &times;</span>').join('') +
        selectedInterests.map(i => '<span class="tag-pill" onclick="removeTargetItem(\\'interest\\',\\'' + i.id + '\\')">Minat: ' + i.name + ' &times;</span>').join('');
    }

    async function estimateReachNow() {
      const out = document.getElementById('reachEstOut');
      out.style.display = 'block';
      out.textContent = 'Menghitung estimasi audiens aktif di graph.facebook.com/v25.0/delivery_estimate...';
      const res = await fetch('/api/ads/pro/delivery-estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
        body: JSON.stringify({
          adAccountId: document.getElementById('targetAdAccountId')?.value || '',
          ageMin: Number(document.getElementById('ageMin').value || 18),
          ageMax: Number(document.getElementById('ageMax').value || 55),
          gender: document.getElementById('genderSelect').value,
          interests: selectedInterests,
          cities: selectedCities
        })
      });
      out.textContent = JSON.stringify(await res.json(), null, 2);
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
          primaryText: document.getElementById('primaryText').value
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
      if (!selectedFileBase64) { alert('Pilih file gambar atau video iklan terlebih dahulu.'); return; }
      const btn = document.getElementById('submitBtn');
      btn.disabled = true;
      btn.textContent = 'Mengupload & Meluncurkan ke Cloud + Meta API...';
      document.getElementById('uploadResult').textContent = 'Mengupload ke MinIO S3 + /adimages atau /advideos & membuat struktur kampanye...';

      const channels = Array.from(document.querySelectorAll('.ch:checked')).map(c => c.value);
      const headlineVariants = document.getElementById('headlineVariants').value.split(/\\r?\\n/).map(s => s.trim()).filter(Boolean);
      const primaryTextVariants = document.getElementById('primaryTextVariants').value.split(/\\r?\\n/).map(s => s.trim()).filter(Boolean);
      const carouselCards = document.getElementById('adFormat').value === 'CAROUSEL'
        ? [
            { headline: document.getElementById('cCard1Title').value, description: document.getElementById('cCard1Desc').value },
            { headline: document.getElementById('cCard2Title').value, description: document.getElementById('cCard2Desc').value },
            { headline: document.getElementById('cCard3Title').value, description: document.getElementById('cCard3Desc').value }
          ]
        : [];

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
            adFormat: document.getElementById('adFormat').value,
            placementPreset: document.getElementById('placementPreset').value,
            carouselCards,
            useWhatsappLink: document.getElementById('useWhatsappLink').checked,
            whatsappNumber: document.getElementById('whatsappNumber').value,
            whatsappPrefill: document.getElementById('whatsappPrefill').value,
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
            primaryText: decodeEmojiShortcodes(document.getElementById('primaryText').value),
            preserveExactCaption: document.getElementById('preserveExactCaption').checked,
            destinationUrl: document.getElementById('destUrl').value
          })
        });
        document.getElementById('uploadResult').textContent = JSON.stringify(await res.json(), null, 2);
        await loadCampaigns();
      } catch (err) {
        document.getElementById('uploadResult').textContent = 'Error: ' + err.message;
      } finally {
        btn.disabled = false;
        btn.textContent = 'Upload S3 & Luncurkan Kampanye Pro';
      }
    }

    async function loadCampaigns() {
      const res = await fetch('/api/ads/campaigns');
      const body = await res.json();
      const gal = document.getElementById('adGallery');
      if (!body.campaigns || !body.campaigns.length) { gal.innerHTML = '<p class="sub">Belum ada kreatif tersimpan.</p>'; return; }
      gal.innerHTML = body.campaigns.map(c => {
        const isVid = String(c.media_mime || '').startsWith('video/');
        const mediaTag = isVid ? '<video controls muted src="' + c.media_url + '"></video>' : '<img src="' + c.media_url + '" alt="Ad" />';
        const qrLink = '/api/qr?url=' + encodeURIComponent(c.short_url || c.destination_url);
        return '<div class="ad-item"><div class="ad-media">' + mediaTag + '</div><div class="ad-body">' +
          '<span class="badge" style="margin-bottom:5px">' + c.status + ' • ' + c.brand_domain + '</span>' +
          '<h4>' + (c.headline || c.campaign_name) + '</h4>' +
          '<p class="sub" style="margin-bottom:6px;white-space:pre-line">' + (c.primary_text || '').slice(0, 220) + '</p>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap"><a href="' + c.media_url + '" target="_blank">S3 Media &rarr;</a>' +
          (c.short_url ? '<a href="' + c.short_url + '" target="_blank">Shortlink &rarr;</a>' : '') +
          '<a href="' + qrLink + '" target="_blank">QR SVG &rarr;</a></div></div></div>';
      }).join('');
    }

    async function loadLiveHierarchy() {
      const acct = document.getElementById('targetAdAccountId')?.value || '';
      const level = document.getElementById('hierarchyLevel').value;
      const wrap = document.getElementById('liveCampaignsTable');
      wrap.innerHTML = '<p class="sub">Memuat ' + level + ' dari Meta API...</p>';

      const url = level === 'campaigns'
        ? '/api/ads/pro/live-campaigns?adAccountId=' + encodeURIComponent(acct)
        : '/api/ads/pro/hierarchy?adAccountId=' + encodeURIComponent(acct) + '&level=' + encodeURIComponent(level);
      const res = await fetch(url);
      const data = await res.json();
      if (!data.ok) { wrap.innerHTML = '<p style="color:#fca5a5">' + (data.error || 'Error') + '</p>'; return; }

      const rows = level === 'campaigns' ? (data.campaigns || []) : (data.items || []);
      if (!rows.length) { wrap.innerHTML = '<p class="sub">Tidak ada item.</p>'; return; }

      wrap.innerHTML = '<table><thead><tr><th><input type="checkbox" onchange="toggleAllBulk(this)" /></th><th>Nama &amp; ID</th><th>Status</th><th>Detail / Metrik</th><th>Aksi</th></tr></thead><tbody>' +
        rows.map(r => {
          const isAct = r.status === 'ACTIVE';
          let detail = '';
          if (level === 'campaigns') {
            const ins = r.insights || {};
            detail = (r.objective || '-') + ' | Spend ' + ins.spend + ' | Klik ' + ins.clicks + ' | CTR ' + ins.ctr + '%';
          } else if (level === 'adsets') {
            detail = (r.optimization_goal || '-') + ' | ' + (r.daily_budget ? 'Rp ' + Number(r.daily_budget).toLocaleString('id-ID') : 'CBO');
          } else {
            const thumb = r.creative?.thumbnail_url ? '<img src="' + r.creative.thumbnail_url + '" style="width:42px;height:42px;border-radius:6px;vertical-align:middle;margin-right:6px" />' : '';
            detail = thumb + (r.creative?.title || r.creative?.body || 'Ad Creative');
          }
          return '<tr><td><input type="checkbox" class="bulk-id" value="' + r.id + '" /></td>' +
            '<td><b>' + (r.name || r.id) + '</b><br/><span class="sub">' + r.id + '</span></td>' +
            '<td><span class="badge">' + (r.effectiveStatus || r.effective_status || r.status) + '</span></td>' +
            '<td>' + detail + '</td>' +
            '<td style="display:flex;gap:5px;flex-wrap:wrap">' +
              '<button class="btn-sec" onclick="mutateCamp(\\'' + r.id + '\\',\\'' + (isAct ? 'PAUSE' : 'ACTIVATE') + '\\')">' + (isAct ? 'Pause' : 'Aktifkan') + '</button>' +
              (level !== 'ads' ? '<button class="btn-sec" onclick="mutateCamp(\\'' + r.id + '\\',\\'SCALE_PLUS_15\\')">+15%</button><button class="btn-sec" onclick="mutateCamp(\\'' + r.id + '\\',\\'CLONE_AB\\')">Clone A/B</button>' : '') +
            '</td></tr>';
        }).join('') + '</tbody></table>';
    }

    function toggleAllBulk(master) {
      document.querySelectorAll('.bulk-id').forEach(cb => { cb.checked = master.checked; });
    }

    async function runBulkAction(action) {
      const objectIds = Array.from(document.querySelectorAll('.bulk-id:checked')).map(cb => cb.value);
      const out = document.getElementById('liveMutationOut');
      out.style.display = 'block';
      out.textContent = 'Mengeksekusi bulk ' + action + ' pada ' + objectIds.length + ' objek...';
      const res = await fetch('/api/ads/pro/bulk-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
        body: JSON.stringify({ objectIds, action })
      });
      out.textContent = JSON.stringify(await res.json(), null, 2);
      await loadLiveHierarchy();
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
      await loadLiveHierarchy();
    }

    async function loadBreakdown(dim) {
      const acct = document.getElementById('targetAdAccountId')?.value || '';
      const wrap = document.getElementById('breakdownTableWrap');
      wrap.innerHTML = '<p class="sub">Menarik breakdown ' + dim + ' dari Meta API...</p>';
      const res = await fetch('/api/ads/pro/breakdowns?adAccountId=' + encodeURIComponent(acct) + '&dimension=' + encodeURIComponent(dim));
      const d = await res.json();
      if (!d.ok || !d.rows.length) { wrap.innerHTML = '<p class="sub">' + (d.error || 'Belum ada data historis pada dimensi ini.') + '</p>'; return; }
      wrap.innerHTML = '<table><thead><tr><th>Segmen (' + d.dimension + ')</th><th>Spend</th><th>Impressions</th><th>Clicks</th><th>CTR %</th><th>CPC</th><th>Conv</th></tr></thead><tbody>' +
        d.rows.map(r => {
          const seg = dim === 'placement' ? ((r.publisher_platform || '') + ' / ' + (r.platform_position || '')) :
            dim === 'age_gender' ? ((r.age || '') + ' • ' + (r.gender || '')) :
            dim === 'hourly' ? (r.hourly || '-') : (r.region || '-');
          return '<tr><td><b>' + seg + '</b></td><td>' + r.spend.toLocaleString('id-ID') + '</td><td>' + r.impressions.toLocaleString('id-ID') + '</td><td>' + r.clicks + '</td><td><b style="color:#10b981">' + r.ctr + '%</b></td><td>' + r.cpc.toLocaleString('id-ID') + '</td><td>' + r.conversions + '</td></tr>';
        }).join('') + '</tbody></table>';
    }

    async function loadAccountDiagnostics() {
      const res = await fetch('/api/ads/pro/account-diagnostics');
      const d = await res.json();
      const banner = document.getElementById('spendCapBanner');
      const blocked = (d.accounts || []).find(a => a.isDefaultSelected && a.isSpendCapBlocked);
      if (blocked) {
        banner.style.display = 'block';
        banner.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">' +
          '<div><b>PERINGATAN SPEND CAP TERDETEKSI (' + blocked.name + ' • ' + blocked.id + '):</b> Pengeluaran sudah 100% menyentuh batas Spend Cap (<b>' + Number(blocked.amountSpent).toLocaleString('id-ID') + ' / ' + Number(blocked.spendCap).toLocaleString('id-ID') + ' ' + blocked.currency + '</b>). Iklan baru tidak akan jalan sebelum Spend Cap di-reset/dihapus.</div>' +
          '<div style="display:flex;gap:8px"><button class="btn-warn" onclick="fixSpendCap(\\'' + blocked.id + '\\',\\'RESET\\')">Reset Counter Spend Cap</button><button class="btn-warn" onclick="fixSpendCap(\\'' + blocked.id + '\\',\\'DELETE\\')">Hapus Batas Spend Cap</button></div>' +
          '</div>';
      } else {
        banner.style.display = 'none';
      }

      const wrap = document.getElementById('diagTableWrap');
      if (!wrap || !d.accounts) return;
      wrap.innerHTML = '<table><thead><tr><th>Ad Account</th><th>Status</th><th>Spend / Cap (Balance)</th><th>Pixels</th><th>Aksi Spend Cap</th></tr></thead><tbody>' +
        d.accounts.map(a => {
          const pxTxt = (a.pixels || []).map(p => p.name + ' (' + p.id + ')').join('<br/>') || '-';
          return '<tr><td><b>' + (a.name || a.id) + '</b><br/><span class="sub">' + a.id + ' • ' + (a.timezoneName || '') + '</span></td>' +
            '<td><span class="badge">' + (a.statusLabel || a.error) + '</span>' + (a.alerts?.length ? '<br/><span style="color:#fbbf24;font-size:11px">' + a.alerts[0] + '</span>' : '') + '</td>' +
            '<td>Spent: ' + Number(a.amountSpent || 0).toLocaleString('id-ID') + '<br/>Cap: ' + Number(a.spendCap || 0).toLocaleString('id-ID') + ' (' + (a.spendCapPct || 0) + '%)</td>' +
            '<td>' + pxTxt + '</td>' +
            '<td style="display:flex;gap:5px;flex-wrap:wrap"><button class="btn-sec" onclick="fixSpendCap(\\'' + a.id + '\\',\\'RESET\\')">Reset Cap</button><button class="btn-warn" onclick="fixSpendCap(\\'' + a.id + '\\',\\'DELETE\\')">Hapus Cap</button></td></tr>';
        }).join('') + '</tbody></table>';
    }

    async function fixSpendCap(adAccountId, action) {
      const out = document.getElementById('spendCapOut');
      if (out) { out.style.display = 'block'; out.textContent = 'Menjalankan ' + action + ' pada ' + adAccountId + '...'; }
      const res = await fetch('/api/ads/pro/spend-cap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
        body: JSON.stringify({ adAccountId, action })
      });
      const body = await res.json();
      if (out) out.textContent = JSON.stringify(body, null, 2);
      await loadAccountDiagnostics();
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
          ? data.audiences.map(a => '<option value="' + a.id + '">' + a.name + ' (' + a.subtype + ')</option>').join('')
          : '<option value="">Belum ada Custom Audience</option>';
      }
    }

    async function createAudienceNow() {
      const out = document.getElementById('audCreateOut');
      out.style.display = 'block';
      const res = await fetch('/api/ads/pro/audiences/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
        body: JSON.stringify({
          adAccountId: document.getElementById('targetAdAccountId')?.value || '',
          kind: document.getElementById('audKind').value,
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

    async function loadRulesTab() {
      await Promise.all([loadRules(), loadNativeRules()]);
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
      const res = await fetch('/api/ads/pro/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
        body: JSON.stringify({
          maxZeroConvSpend: Number(document.getElementById('ruleMaxSpend').value || 15),
          minRoas: Number(document.getElementById('ruleMinRoas').value || 1.2),
          scaleRoas: Number(document.getElementById('ruleScaleRoas').value || 2.8),
          maxFatigueFrequency: Number(document.getElementById('ruleMaxFreq').value || 3.2),
          minCtrPct: Number(document.getElementById('ruleMinCtr').value || 0.9),
          minThumbstopPct: Number(document.getElementById('ruleMinThumb').value || 28)
        })
      });
      document.getElementById('rulesOut').textContent = JSON.stringify(await res.json(), null, 2);
    }

    async function runLiveGuardrailNow() {
      const res = await fetch('/api/ads/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
        body: '{}'
      });
      document.getElementById('rulesOut').textContent = JSON.stringify(await res.json(), null, 2);
    }

    async function loadNativeRules() {
      const acct = document.getElementById('targetAdAccountId')?.value || '';
      const res = await fetch('/api/ads/pro/native-rules?adAccountId=' + encodeURIComponent(acct));
      document.getElementById('nativeRulesOut').textContent = JSON.stringify(await res.json(), null, 2);
    }

    async function createNativeMetaRule() {
      const res = await fetch('/api/ads/pro/native-rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Studio-Token': STUDIO_TOKEN },
        body: JSON.stringify({
          mode: 'CREATE_STOPLOSS',
          adAccountId: document.getElementById('targetAdAccountId')?.value || '',
          ruleName: document.getElementById('natRuleName').value,
          minSpendIdr: Number(document.getElementById('natMinSpend').value || 75000)
        })
      });
      document.getElementById('nativeRulesOut').textContent = JSON.stringify(await res.json(), null, 2);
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
        '<div class="kpi"><div class="k-lbl">Break-Even CPA</div><div class="k-val">Rp ' + Number(u.breakEvenCpaIdr || 0).toLocaleString('id-ID') + '</div></div>' +
        '<div class="kpi"><div class="k-lbl">Target Cost Cap</div><div class="k-val" style="color:#10b981">Rp ' + Number(u.recommendedMetaCostCapIdr || 0).toLocaleString('id-ID') + '</div></div>' +
        '<div class="kpi"><div class="k-lbl">Target ROAS</div><div class="k-val">' + u.targetRoas + 'x</div></div>' +
        '<div class="kpi"><div class="k-lbl">Blended MER</div><div class="k-val">' + u.blendedMer + 'x</div></div>' +
        '<div class="kpi"><div class="k-lbl">Proyeksi Net/Bulan</div><div class="k-val" style="color:' + (p.projectedMonthlyNetProfitIdr >= 0 ? '#10b981' : '#ef4444') + '">Rp ' + Number(p.projectedMonthlyNetProfitIdr || 0).toLocaleString('id-ID') + '</div></div>';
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
      document.getElementById('spyOut').textContent = 'Memindai SERP OpenSERP + SearXNG + Crawl4AI + Browserless...';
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

    function downloadCsv(platform) {
      const brand = encodeURIComponent(document.getElementById('brandDomain').value);
      const camp = encodeURIComponent(document.getElementById('campaignName').value);
      const bdg = encodeURIComponent(document.getElementById('dailyBudget').value || 150000);
      const url = '/api/ads/pro/export-csv?platform=' + encodeURIComponent(platform) + '&brandDomain=' + brand + '&campaignName=' + camp + '&dailyBudgetIdr=' + bdg;
      window.location.href = url;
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
          const pageInfo = m.pageId ? (' • Page: ' + (m.checks?.page?.name || m.pageId)) : '';
          const acctInfo = m.adAccountId ? (' • Ads: ' + (m.checks?.adAccount?.name || m.adAccountId) + ' (' + m.adAccountId + ')') : '';
          el.innerHTML = '<span style="color:#10b981;font-weight:700">TERHUBUNG LIVE (200 OK)</span> — ' + idName + pageInfo + acctInfo;
        } else {
          document.getElementById('metaConfigForm').style.display = 'block';
          el.innerHTML = '<span style="color:#f59e0b;font-weight:700">BELUM TERHUBUNG</span> — Isi form atau buka <a href="/connect-meta">/connect-meta</a>.';
        }

        const pSel = document.getElementById('targetPageId');
        if (pSel) {
          const pages = m.availablePages || [];
          pSel.innerHTML = pages.length
            ? pages.map(p => '<option value="' + p.id + '"' + (p.id === m.pageId ? ' selected' : '') + '>' + p.name + ' (' + p.id + ')</option>').join('')
            : (m.pageId ? '<option value="' + m.pageId + '" selected>' + m.pageId + '</option>' : '<option value="">Belum ada Page</option>');
        }
        const aSel = document.getElementById('targetAdAccountId');
        if (aSel) {
          const accts = m.availableAdAccounts || [];
          aSel.innerHTML = accts.length
            ? accts.map(a => '<option value="' + a.id + '"' + (a.id === m.adAccountId ? ' selected' : '') + '>' + a.name + ' (' + a.id + (Number(a.accountStatus) === 1 ? ' • AKTIF' : ' • status ' + a.accountStatus) + ')</option>').join('')
            : (m.adAccountId ? '<option value="' + m.adAccountId + '" selected>' + m.adAccountId + '</option>' : '<option value="">Belum ada Ad Account</option>');
        }
      } catch (e) {
        document.getElementById('metaStatusLine').textContent = 'Error status: ' + e.message;
      }
    }

    async function saveMetaConnection() {
      const out = document.getElementById('metaVerifyOut');
      out.style.display = 'block';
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
    loadAccountDiagnostics();
    loadCampaigns();
  </script>
</body>
</html>`;
}
