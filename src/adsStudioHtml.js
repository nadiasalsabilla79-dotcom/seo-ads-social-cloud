export function renderAdsStudioHtml(config, studioToken = "") {
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Cloud Ad Upload &amp; Campaign Studio — DeepOcean Muse &amp; DaftarMitra ID</title>
  <style>
    :root {
      --bg: #070a10;
      --card: #0f1522;
      --border: #1e293b;
      --text: #f1f5f9;
      --muted: #94a3b8;
      --accent: #10b981;
      --cyan: #06b6d4;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg); color: var(--text); line-height: 1.55; padding: 28px 20px 70px;
    }
    .wrap { max-width: 1180px; margin: 0 auto; }
    header {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
      gap: 16px; padding-bottom: 20px; border-bottom: 1px solid var(--border); margin-bottom: 24px;
    }
    .badge {
      display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 700;
      background: rgba(16,185,129,0.15); color: var(--accent); border: 1px solid rgba(16,185,129,0.35);
    }
    h1 { font-size: 24px; margin-top: 6px; }
    .sub { color: var(--muted); font-size: 13.5px; }
    .layout { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 20px; margin-bottom: 28px; }
    @media (max-width: 860px) { .layout { grid-template-columns: 1fr; } }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 22px; }
    .card h2 { font-size: 17px; margin-bottom: 14px; }
    label { display: block; font-size: 12.5px; font-weight: 600; color: var(--muted); margin-bottom: 5px; }
    input, select, textarea {
      width: 100%; background: #090d16; border: 1px solid var(--border); color: var(--text);
      padding: 10px 12px; border-radius: 8px; font-size: 13.5px; margin-bottom: 14px;
    }
    textarea { min-height: 88px; resize: vertical; }
    .dropzone {
      border: 2px dashed #334155; border-radius: 12px; padding: 24px; text-align: center;
      cursor: pointer; background: #090d16; margin-bottom: 16px; transition: border-color 0.2s;
    }
    .dropzone:hover { border-color: var(--accent); }
    .channels { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 16px; }
    .chip {
      display: flex; align-items: center; gap: 6px; background: #090d16; border: 1px solid var(--border);
      padding: 7px 12px; border-radius: 8px; font-size: 12.5px; cursor: pointer;
    }
    .chip input { width: auto; margin: 0; }
    .btn {
      background: var(--accent); color: #03150e; font-weight: 700; border: none;
      padding: 11px 18px; border-radius: 9px; cursor: pointer; font-size: 14px; width: 100%;
    }
    .btn-sec {
      background: #1e293b; color: var(--text); font-weight: 600; border: 1px solid #334155;
      padding: 7px 12px; border-radius: 7px; cursor: pointer; font-size: 12px;
    }
    .preview-box {
      background: #080b13; border: 1px solid var(--border); border-radius: 12px; padding: 14px;
      min-height: 260px; display: flex; flex-direction: column; justify-content: center; align-items: center;
    }
    .preview-box img, .preview-box video { max-width: 100%; max-height: 340px; border-radius: 8px; }
    .gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
    .ad-item { background: #0b101b; border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
    .ad-media { height: 190px; background: #05080e; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .ad-media img, .ad-media video { width: 100%; height: 100%; object-fit: cover; }
    .ad-body { padding: 14px; font-size: 12.5px; }
    .ad-body h4 { font-size: 14.5px; margin-bottom: 4px; color: #fff; }
    a { color: var(--cyan); text-decoration: none; }
    a:hover { text-decoration: underline; }
    pre {
      background: #05080f; border: 1px solid var(--border); border-radius: 8px;
      padding: 12px; font-size: 12px; overflow-x: auto; margin-top: 14px; color: #cbd5e1;
    }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <span class="badge">CLOUD AD STUDIO • MINIO S3 CDN + SHLINK QR + N8N + META ADS</span>
        <h1>Upload Materi Iklan &amp; Peluncur Kampanye Cloud</h1>
        <p class="sub">Upload gambar (.png/.jpg/.webp) atau video Reels/Ads (.mp4) langsung ke S3 Cloud &amp; antrian otomatis n8n.</p>
      </div>
      <div style="display:flex;gap:10px">
        <a href="/" class="btn-sec">&larr; Command Center</a>
        <button class="btn-sec" onclick="fillPreset('muse')">Isi Template DeepOcean Muse</button>
        <button class="btn-sec" onclick="fillPreset('mitra')">Isi Template DaftarMitra ID</button>
      </div>
    </header>

    <div class="card" style="margin-bottom:22px;border-color:#1e3a5f">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px">
        <div>
          <h2 style="margin:0">0. Status &amp; Koneksi Live Meta Graph + Ads Manager API (v25.0)</h2>
          <p class="sub" id="metaStatusLine">Memeriksa status koneksi ke graph.facebook.com/v25.0...</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <a href="/connect-meta" class="btn-sec" style="background:#0ea5e9;color:#02131d;border:none;font-weight:700">Buka Wizard Koneksi Meta 1-Klik (/connect-meta) &rarr;</a>
          <button class="btn-sec" onclick="toggleMetaForm()">Tutup / Buka Form Cepat</button>
        </div>
      </div>
      <div id="metaConfigForm" style="display:block;padding-top:12px;border-top:1px solid var(--border)">
        <p style="font-size:12.5px;color:#94a3b8;margin-bottom:10px">Butuh panduan + deteksi otomatis Page ID &amp; Ad Account ID dari 1 token? Klik tombol biru <b>Wizard Koneksi Meta 1-Klik (/connect-meta)</b> di kanan atas.</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
          <div>
            <label>Meta System User / Page Access Token (EAA...)</label>
            <input id="metaToken" type="password" placeholder="EAA..." />
          </div>
          <div>
            <label>Facebook Page ID (Wajib untuk Post &amp; Ads — kosongkan untuk auto-detect)</label>
            <input id="metaPageId" placeholder="Contoh: 118446843345930 (opsional jika deteksi otomatis)" />
          </div>
          <div>
            <label>Meta Ad Account ID (Ads Manager — kosongkan untuk auto-detect)</label>
            <input id="metaAdAccountId" placeholder="Contoh: act_1234567890" />
          </div>
          <div>
            <label>Instagram Business User ID &amp; Pixel ID (Opsional, pisahkan koma)</label>
            <input id="metaIgAndPixel" placeholder="IG_USER_ID, PIXEL_ID" />
          </div>
        </div>
        <button class="btn" style="max-width:340px" onclick="saveMetaConnection()">Simpan &amp; Verifikasi Live ke Meta v25.0</button>
        <pre id="metaVerifyOut" style="display:none"></pre>
      </div>
    </div>

    <div class="layout">
      <div class="card">
        <h2>1. Upload Kreatif &amp; Detail Kampanye</h2>

        <div class="dropzone" onclick="document.getElementById('fileInput').click()">
          <p id="fileLabel" style="font-weight:600;color:#e2e8f0">Klik di sini untuk pilih Gambar (.png/.jpg/.webp) atau Video (.mp4)</p>
          <p style="font-size:12px;color:var(--muted);margin-top:4px">Tersimpan permanen di Railway MinIO S3 CDN (siap untuk Meta Ads, IG Graph &amp; TikTok API)</p>
          <input id="fileInput" type="file" accept="image/*,video/mp4,video/quicktime" style="display:none" onchange="onFilePicked(event)" />
        </div>

        <label>Pilih Brand / Domain Bisnis</label>
        <select id="brandDomain" onchange="onBrandChange()">
          <option value="muse.deepocean.studio">muse.deepocean.studio — DeepOcean Muse (AI Tools &amp; Digital Store)</option>
          <option value="daftarmitra.co">daftarmitra.co — DaftarMitra ID (Kemitraan Driver Gojek/Grab/Maxim/Shopee)</option>
        </select>

        <label>Nama Kampanye</label>
        <input id="campaignName" value="Muse - Promo AI Tools &amp; Streaming QRIS Instan" />

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
          <div>
            <label>Pilih Facebook Page Tujuan (Auto dari Meta)</label>
            <select id="targetPageId">
              <option value="">-- Memuat daftar Page Meta --</option>
            </select>
          </div>
          <div>
            <label>Pilih Meta Ad Account (Ads Manager)</label>
            <select id="targetAdAccountId">
              <option value="">-- Memuat Ad Account --</option>
            </select>
          </div>
        </div>

        <label>Mode Penayangan Meta Ads Manager</label>
        <select id="metaAdStatus">
          <option value="PAUSED">PAUSED — Buat Draft Aman di Ads Manager (Bisa Review Sebelum Burn Budget)</option>
          <option value="ACTIVE">ACTIVE — Langsung Tayang Live di Meta Ads Manager</option>
        </select>

        <label>Channel Distribusi Otomatis</label>
        <div class="channels">
          <label class="chip"><input type="checkbox" class="ch" value="meta_paid_ads" checked /> Meta Paid Ads (FB/IG)</label>
          <label class="chip"><input type="checkbox" class="ch" value="fb_ig_organic" checked /> FB &amp; IG Feed/Reels</label>
          <label class="chip"><input type="checkbox" class="ch" value="tiktok_ads" /> TikTok Spark / Ads</label>
          <label class="chip"><input type="checkbox" class="ch" value="google_pmax" /> Google PMax / Search</label>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
          <div>
            <label>Budget Harian (IDR)</label>
            <input id="dailyBudget" type="number" value="150000" />
          </div>
          <div>
            <label>Tombol CTA</label>
            <select id="ctaBtn">
              <option value="SHOP_NOW">BELI SEKARANG (SHOP_NOW)</option>
              <option value="SIGN_UP">DAFTAR SEKARANG (SIGN_UP)</option>
              <option value="LEARN_MORE">PELAJARI SELENGKAPNYA</option>
              <option value="WHATSAPP_MESSAGE">CHAT WHATSAPP</option>
            </select>
          </div>
        </div>

        <label>Headline Iklan (Maks 6-8 Kata Tajam)</label>
        <input id="headline" value="Akun AI &amp; Streaming Aktif Dalam 15 Detik" />

        <label>Teks Utama Iklan / Caption (Otomatis Bebas Penalti Link)</label>
        <textarea id="primaryText">Akses ChatGPT, Claude, Canva, hingga YouTube Premium dengan pengiriman otomatis kurang dari 15 detik via QRIS &amp; USDT. Tanpa kartu kredit luar negeri.</textarea>

        <label>URL Tujuan (Otomatis Dibuatkan Shortlink Shlink + QR Code)</label>
        <input id="destUrl" value="https://muse.deepocean.studio" />

        <button class="btn" id="submitBtn" onclick="uploadAndLaunch()">Upload ke Cloud S3 &amp; Jalankan Kampanye Iklan</button>
        <pre id="uploadResult">Belum ada upload baru pada sesi ini.</pre>
      </div>

      <div class="card">
        <h2>2. Live Preview Materi Iklan</h2>
        <div class="preview-box" id="previewBox">
          <p style="color:var(--muted);font-size:13px">Pilih file gambar atau video di sebelah kiri untuk melihat preview tampilan iklan.</p>
        </div>
        <div style="margin-top:16px;padding:14px;background:#090d16;border-radius:10px;border:1px solid var(--border)">
          <div style="font-size:11px;color:var(--accent);font-weight:700;margin-bottom:4px" id="prevDomain">MUSE.DEEPOCEAN.STUDIO</div>
          <div style="font-size:15px;font-weight:700;margin-bottom:6px" id="prevHeadline">Akun AI &amp; Streaming Aktif Dalam 15 Detik</div>
          <div style="font-size:13px;color:#cbd5e1" id="prevBody">Akses ChatGPT, Claude, Canva, hingga YouTube Premium dengan pengiriman otomatis kurang dari 15 detik via QRIS.</div>
        </div>
      </div>
    </div>

    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <h2 style="margin:0">3. Galeri Kampanye &amp; Kreatif Iklan di Cloud (MinIO S3 + Postgres)</h2>
        <button class="btn-sec" onclick="loadCampaigns()">Refresh Daftar Iklan</button>
      </div>
      <div class="gallery" id="adGallery">
        <p style="color:var(--muted);font-size:13px">Memuat daftar kampanye...</p>
      </div>
    </div>
  </div>

  <script>
    const STUDIO_TOKEN = ${JSON.stringify(studioToken)};
    let selectedFileBase64 = '';
    let selectedFileName = '';
    let selectedFileMime = '';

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
        document.getElementById('ctaBtn').value = 'SIGN_UP';
        document.getElementById('headline').value = 'Daftar Mitra Driver Online Resmi Cepat Di HP';
        document.getElementById('primaryText').value = 'Pra-registrasi kemitraan driver Gojek, Grab, Maxim, dan Shopee Driver dalam 1 portal ringan yang ramah semua handphone.';
        document.getElementById('destUrl').value = 'https://daftarmitra.co';
      } else {
        document.getElementById('brandDomain').value = 'muse.deepocean.studio';
        document.getElementById('campaignName').value = 'Muse - Promo AI Tools & Streaming QRIS Instan';
        document.getElementById('ctaBtn').value = 'SHOP_NOW';
        document.getElementById('headline').value = 'Akun AI & Streaming Aktif Dalam 15 Detik';
        document.getElementById('primaryText').value = 'Akses ChatGPT, Claude, Canva, hingga YouTube Premium dengan pengiriman otomatis kurang dari 15 detik via QRIS & USDT.';
        document.getElementById('destUrl').value = 'https://muse.deepocean.studio';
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
        if (selectedFileMime.startsWith('video/')) {
          box.innerHTML = '<video controls autoplay muted loop src="' + selectedFileBase64 + '"></video>';
        } else {
          box.innerHTML = '<img src="' + selectedFileBase64 + '" alt="Preview" />';
        }
      };
      reader.readAsDataURL(file);
    }

    async function uploadAndLaunch() {
      if (!selectedFileBase64) {
        alert('Pilih file gambar atau video iklan terlebih dahulu.');
        return;
      }
      const btn = document.getElementById('submitBtn');
      btn.disabled = true;
      btn.textContent = 'Mengupload ke MinIO S3 & Menjadwalkan ke n8n...';
      document.getElementById('uploadResult').textContent = 'Sedang mengupload kreatif ke Railway MinIO S3 CDN...';

      const channels = Array.from(document.querySelectorAll('.ch:checked')).map(c => c.value);
      try {
        const res = await fetch('/api/ads/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Studio-Token': STUDIO_TOKEN
          },
          body: JSON.stringify({
            fileName: selectedFileName,
            mimeType: selectedFileMime,
            base64Data: selectedFileBase64,
            brandDomain: document.getElementById('brandDomain').value,
            campaignName: document.getElementById('campaignName').value,
            metaPageId: document.getElementById('targetPageId')?.value || '',
            metaAdAccountId: document.getElementById('targetAdAccountId')?.value || '',
            metaAdStatus: document.getElementById('metaAdStatus')?.value || 'PAUSED',
            channels,
            dailyBudgetIdr: Number(document.getElementById('dailyBudget').value || 0),
            cta: document.getElementById('ctaBtn').value,
            headline: document.getElementById('headline').value,
            primaryText: document.getElementById('primaryText').value,
            destinationUrl: document.getElementById('destUrl').value
          })
        });
        const data = await res.json();
        document.getElementById('uploadResult').textContent = JSON.stringify(data, null, 2);
        await loadCampaigns();
      } catch (err) {
        document.getElementById('uploadResult').textContent = 'Error: ' + err.message;
      } finally {
        btn.disabled = false;
        btn.textContent = 'Upload ke Cloud S3 & Jalankan Kampanye Iklan';
      }
    }

    async function loadCampaigns() {
      const res = await fetch('/api/ads/campaigns');
      const body = await res.json();
      const gal = document.getElementById('adGallery');
      if (!body.campaigns || body.campaigns.length === 0) {
        gal.innerHTML = '<p style="color:var(--muted);font-size:13px">Belum ada materi iklan yang diupload. Upload gambar/video pertama Anda di atas.</p>';
        return;
      }
      gal.innerHTML = body.campaigns.map(c => {
        const isVid = String(c.media_mime || '').startsWith('video/');
        const mediaTag = isVid
          ? '<video controls muted src="' + c.media_url + '"></video>'
          : '<img src="' + c.media_url + '" alt="Ad Creative" />';
        const qrLink = '/api/qr?url=' + encodeURIComponent(c.short_url || c.destination_url);
        return '<div class="ad-item">' +
          '<div class="ad-media">' + mediaTag + '</div>' +
          '<div class="ad-body">' +
            '<span class="badge" style="margin-bottom:6px">' + c.status + ' • ' + c.brand_domain + '</span>' +
            '<h4>' + (c.headline || c.campaign_name) + '</h4>' +
            '<p style="color:var(--muted);margin-bottom:8px">' + (c.primary_text || '').slice(0, 110) + '</p>' +
            '<div style="display:flex;flex-wrap:wrap;gap:10px;font-size:12px">' +
              '<a href="' + c.media_url + '" target="_blank">S3 Media URL &rarr;</a>' +
              (c.short_url ? '<a href="' + c.short_url + '" target="_blank">Shortlink &rarr;</a>' : '') +
              '<a href="' + qrLink + '" target="_blank">QR Code SVG &rarr;</a>' +
            '</div>' +
          '</div>' +
        '</div>';
      }).join('');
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
          el.innerHTML = '<span style="color:#f59e0b;font-weight:700">BELUM TERHUBUNG KE AKUN META ANDA</span> — Isi form di bawah ini atau buka <a href="/connect-meta">/connect-meta</a> untuk deteksi otomatis Page &amp; Ad Account.';
        }

        const pSel = document.getElementById('targetPageId');
        if (pSel) {
          const pages = m.availablePages || [];
          pSel.innerHTML = pages.length
            ? pages.map(p => '<option value="' + p.id + '"' + (p.id === m.pageId ? ' selected' : '') + '>' + p.name + ' (' + p.id + ')' + (p.igUsername ? ' • IG @' + p.igUsername : '') + '</option>').join('')
            : (m.pageId ? '<option value="' + m.pageId + '" selected>' + (m.checks?.page?.name || m.pageId) + ' (' + m.pageId + ')</option>' : '<option value="">Belum ada Page Meta terhubung</option>');
        }

        const aSel = document.getElementById('targetAdAccountId');
        if (aSel) {
          const accts = m.availableAdAccounts || [];
          aSel.innerHTML = accts.length
            ? accts.map(a => '<option value="' + a.id + '"' + (a.id === m.adAccountId ? ' selected' : '') + '>' + a.name + ' (' + a.id + ' • ' + (a.currency || 'IDR') + (Number(a.accountStatus) === 1 ? ' • AKTIF' : ' • status ' + a.accountStatus) + ')</option>').join('')
            : (m.adAccountId ? '<option value="' + m.adAccountId + '" selected>' + (m.checks?.adAccount?.name || m.adAccountId) + ' (' + m.adAccountId + ')</option>' : '<option value="">Belum ada Ad Account Meta</option>');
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
      const data = await res.json();
      out.textContent = JSON.stringify(data, null, 2);
      await checkMetaStatus();
    }

    checkMetaStatus();
    loadCampaigns();
  </script>
</body>
</html>`;
}
