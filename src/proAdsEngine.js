import { sha256Normalized } from "./capiEngine.js";
import { sanitizeAndAuditCaption } from "./cheatCodesEngine.js";
import { handleSerperBridgeSearch } from "./meshBridge.js";

function normalizeAcctId(rawAcct = "") {
  const s = String(rawAcct || "").trim();
  if (!s) return "";
  return s.startsWith("act_") ? s : `act_${s}`;
}

async function graphFetch(url, options = {}, timeoutMs = 15000) {
  const res = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(timeoutMs),
  });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
}

function clampStr(str = "", maxLen = 30) {
  const clean = String(str || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen).trim();
  const lastSpace = sliced.lastIndexOf(" ");
  return lastSpace > Math.floor(maxLen * 0.55) ? sliced.slice(0, lastSpace).trim() : sliced;
}

// 1. Pre-Flight Ad Policy Compliance Scanner (Meta & TikTok)
export function scanAdPolicyCompliance({ headline = "", primaryText = "", destinationUrl = "" } = {}) {
  const h = String(headline || "").trim();
  const p = String(primaryText || "").trim();
  const findings = [];
  let deductions = 0;

  const personalAttrPatterns = [
    /apakah (kamu|anda) (bangkrut|miskin|terlilit|gagal|gemuk|stres|bodoh|sakit)/gi,
    /utang menumpuk/gi,
    /wajah (kamu|anda) (jelek|kusam|berjerawat)/gi,
  ];
  for (const rx of personalAttrPatterns) {
    if (rx.test(h) || rx.test(p)) {
      deductions += 25;
      findings.push({
        rule: "META_PERSONAL_ATTRIBUTES",
        severity: "HIGH",
        message: "Mengandung asumsi kondisi pribadi audiens ('Apakah Anda miskin/bangkrut/terlilit') — rawan penolakan otomatis Meta.",
      });
      break;
    }
  }

  const hypeClaimRx = /pasti (untung|cuan|kaya|profit)|jaminan 100% untung|cepat kaya tanpa modal|dijamin balik modal|penghasilan tetap harian tanpa kerja/gi;
  if (hypeClaimRx.test(h) || hypeClaimRx.test(p)) {
    deductions += 30;
    findings.push({
      rule: "PROHIBITED_GUARANTEED_INCOME",
      severity: "HIGH",
      message: "Klaim jaminan untung/cuan instan melanggar kebijakan Unrealistic Outcomes Meta & TikTok Ads.",
    });
  }

  const cryptoHypeRx = /(investasi|trading|kripto|crypto|token|forex|binary).{0,35}(pasti profit|tanpa risiko|jaminan cuan|1000%)/gi;
  if (cryptoHypeRx.test(h) || cryptoHypeRx.test(p)) {
    deductions += 20;
    findings.push({
      rule: "FINANCIAL_PRODUCT_HYPOTHESIS",
      severity: "HIGH",
      message: "Kombinasi istilah kripto/keuangan dengan klaim profit berisiko terkena pembatasan izin Financial Products Meta.",
    });
  }

  const words = `${h} ${p}`.split(/\s+/).filter((w) => w.length >= 3);
  const capsWords = words.filter((w) => /^[A-Z0-9]+$/.test(w) && /[A-Z]/.test(w));
  const capsRatio = words.length > 0 ? capsWords.length / words.length : 0;
  if (words.length >= 4 && capsRatio > 0.3) {
    deductions += 12;
    findings.push({
      rule: "EXCESSIVE_ALL_CAPS",
      severity: "MEDIUM",
      message: `Rasio huruf kapital terlalu tinggi (${Math.round(capsRatio * 100)}% > 30%) — menurunkan quality score & memicu filter spam.`,
    });
  }

  if (/!{3,}/.test(`${h} ${p}`) || /(?:[\u{1F300}-\u{1FAFF}].?){4,}/u.test(`${h} ${p}`)) {
    deductions += 10;
    findings.push({
      rule: "PUNCTUATION_OR_EMOJI_SPAM",
      severity: "MEDIUM",
      message: "Terlalu banyak tanda seru beruntun (!!!) atau deretan emoji yang menurunkan trustworthiness iklan.",
    });
  }

  if (h.length > 40) {
    deductions += 10;
    findings.push({
      rule: "HEADLINE_TRUNCATION",
      severity: "MEDIUM",
      message: `Headline ${h.length} karakter (> 40 karakter) akan terpotong di feed seluler Meta.`,
    });
  }

  if (p.length > 125) {
    deductions += 3;
    findings.push({
      rule: "PRIMARY_TEXT_FOLD",
      severity: "INFO",
      message: `Teks utama ${p.length} karakter (> 125 karakter) — pastikan hook terkuat ada di 2 baris pertama sebelum tombol 'See More'.`,
    });
  }

  if (/https?:\/\//i.test(p)) {
    deductions += 12;
    findings.push({
      rule: "OUTBOUND_URL_IN_PRIMARY_COPY",
      severity: "MEDIUM",
      message: "Menaruh URL mentah di teks caption menurunkan jangkauan organik Feed — gunakan tombol CTA/komentar pertama.",
    });
  }

  // Generate compliance-safe rewrite
  const audited = sanitizeAndAuditCaption(p, destinationUrl || "");
  let cleanBody = audited.cleanCaption || p;
  cleanBody = cleanBody
    .replace(/apakah (kamu|anda) (bangkrut|miskin|terlilit|gagal|gemuk|stres|bodoh|sakit)/gi, "banyak tim mencari cara lebih efisien")
    .replace(/utang menumpuk/gi, "biaya operasional yang membengkak")
    .replace(/pasti (untung|cuan|kaya|profit)|jaminan 100% untung|cepat kaya tanpa modal|dijamin balik modal/gi, "dirancang untuk membantu mengoptimalkan hasil")
    .replace(/!{2,}/g, "!");

  if (capsRatio > 0.3) {
    cleanBody = cleanBody
      .split(/\s+/)
      .map((w) => (/^[A-Z]{4,}$/.test(w) && !/^(QRIS|USDT|AI|CRM|API|ROAS|CPA|GOJEK|GRAB)$/i.test(w) ? w[0] + w.slice(1).toLowerCase() : w))
      .join(" ");
  }

  const score = Math.max(0, 100 - deductions);
  return {
    ok: true,
    score,
    compliant: score >= 80,
    riskLevel: score >= 80 ? "LOW" : score >= 55 ? "MEDIUM" : "HIGH",
    findings,
    safeRewrite: {
      headline: clampStr(h.replace(/!{2,}/g, "!"), 40),
      primaryText: cleanBody.trim(),
    },
  };
}

// 2. Unit Economics & Break-Even ROAS / CPA / MER Simulator
export function calculateUnitEconomics(input = {}) {
  const aovIdr = Math.max(1000, Number(input.aovIdr ?? 150000));
  const cogsIdr = Math.max(0, Number(input.cogsIdr ?? 45000));
  const gatewayFeePct = Math.max(0, Math.min(25, Number(input.gatewayFeePct ?? 0.7)));
  const dailyBudgetIdr = Math.max(20000, Number(input.dailyBudgetIdr ?? 300000));
  const estimatedCpcIdr = Math.max(50, Number(input.estimatedCpcIdr ?? 1500));
  const conversionRatePct = Math.max(0.1, Math.min(50, Number(input.conversionRatePct ?? 3.5)));
  const targetNetMarginPct = Math.max(0, Math.min(80, Number(input.targetNetMarginPct ?? 25)));
  const totalStoreRevenueIdr = Math.max(0, Number(input.totalStoreRevenueIdr ?? 0));

  const paymentFeeIdr = Math.round(aovIdr * (gatewayFeePct / 100));
  const grossProfitPerOrderIdr = Math.max(1, aovIdr - cogsIdr - paymentFeeIdr);
  const grossMarginPct = Number(((grossProfitPerOrderIdr / aovIdr) * 100).toFixed(2));
  const breakEvenRoas = Number((aovIdr / grossProfitPerOrderIdr).toFixed(2));
  const breakEvenCpaIdr = Math.round(grossProfitPerOrderIdr);

  const desiredNetProfitPerOrder = aovIdr * (targetNetMarginPct / 100);
  const rawTargetCpa = grossProfitPerOrderIdr - desiredNetProfitPerOrder;
  const targetProfitableCpaIdr = Math.max(1000, Math.round(rawTargetCpa > 0 ? rawTargetCpa : grossProfitPerOrderIdr * 0.5));
  const targetRoas = Number((aovIdr / targetProfitableCpaIdr).toFixed(2));

  const projectedDailyClicks = Math.floor(dailyBudgetIdr / estimatedCpcIdr);
  const projectedDailyConversions = Number(((projectedDailyClicks * conversionRatePct) / 100).toFixed(2));
  const projectedDailyRevenueIdr = Math.round(projectedDailyConversions * aovIdr);
  const projectedDailyGrossProfitIdr = Math.round(projectedDailyConversions * grossProfitPerOrderIdr);
  const projectedDailyNetProfitIdr = Math.round(projectedDailyGrossProfitIdr - dailyBudgetIdr);
  const projectedMonthlyNetProfitIdr = projectedDailyNetProfitIdr * 30;
  const recommendedMetaCostCapIdr = Math.max(5000, Math.round(targetProfitableCpaIdr));
  const merBaselineRev = totalStoreRevenueIdr > 0 ? totalStoreRevenueIdr : projectedDailyRevenueIdr;
  const blendedMer = Number((merBaselineRev / dailyBudgetIdr).toFixed(2));

  return {
    ok: true,
    inputs: {
      aovIdr,
      cogsIdr,
      gatewayFeePct,
      dailyBudgetIdr,
      estimatedCpcIdr,
      conversionRatePct,
      targetNetMarginPct,
    },
    unitEconomics: {
      paymentFeeIdr,
      grossProfitPerOrderIdr,
      grossMarginPct,
      breakEvenRoas,
      breakEvenCpaIdr,
      targetProfitableCpaIdr,
      targetRoas,
      recommendedMetaCostCapIdr,
      blendedMer,
    },
    projections: {
      projectedDailyClicks,
      projectedDailyConversions,
      projectedDailyRevenueIdr,
      projectedDailyGrossProfitIdr,
      projectedDailyNetProfitIdr,
      projectedMonthlyNetProfitIdr,
      isMarginWarning: rawTargetCpa <= 0,
    },
  };
}

// 3. Multi-Channel Ad Creative Pack Generator (Meta DCO + Google PMax + TikTok Spark)
export function generateMultiChannelAdPack({
  brandDomain = "muse.deepocean.studio",
  campaignName = "",
  headline = "",
  primaryText = "",
  destinationUrl = "",
  shortUrl = "",
  keyword = "",
} = {}) {
  const isMitra = String(brandDomain).includes("daftarmitra");
  const cleanDomain = isMitra ? "daftarmitra.co" : "muse.deepocean.studio";
  const kw = String(keyword || (isMitra ? "daftar mitra driver online" : "akun ai premium qris")).trim();
  const baseUrl = shortUrl || destinationUrl || `https://${cleanDomain}`;

  const metaDcoVariants = isMitra
    ? {
        primaryTexts: [
          "Lelah link pendaftaran driver penuh dan form berat di HP? Portal DaftarMitra ID mempermudah pra-registrasi kemitraan Gojek, Grab, Maxim & Shopee Driver dari satu halaman ringan.",
          "Siap narik orderan lebih cepat minggu ini? Cek alur pra-registrasi mitra driver online terbaru langsung dari browser HP dalam hitungan menit tanpa install aplikasi berat.",
          "Satu portal praktis untuk calon mitra Gojek, Grab, Maxim & Shopee Driver. Lengkapi data prasyarat secara rapi agar tidak ditolak berkas saat verifikasi.",
          "Khawatir syarat dokumen SIM, STNK & SKCK kurang lengkap? Gunakan panduan checklist instan di DaftarMitra ID sebelum mengajukan aktivasi driver.",
          "Kuota pendaftaran wilayah prioritas dibuka bertahap setiap minggu. Amankan slot pra-registrasi kemitraan driver Anda sekarang melalui tombol di bawah.",
        ],
        headlines: [
          clampStr(headline || "Daftar Mitra Driver Online Cepat", 40),
          "Portal Resmi Pra-Registrasi Driver",
          "Gojek Grab Maxim Shopee 1 Portal",
          "Cek Syarat Mitra Driver Dalam 2 Menit",
          "Daftar Ojol Praktis Dari HP Anda",
        ],
        descriptions: [
          "Alur pendaftaran mitra driver ringan & mobile-first.",
          "Tanpa aplikasi tambahan. Cek kuota wilayah Anda sekarang.",
        ],
      }
    : {
        primaryTexts: [
          "Butuh akses ChatGPT, Claude, Canva & Streaming cepat tanpa kartu kredit luar negeri? DeepOcean Muse mengirim aktivasi akun otomatis kurang dari 15 detik via QRIS & USDT.",
          "Pengiriman instan <15 detik terverifikasi otomatis 24/7. Ratusan tim kreatif & developer Indonesia memakai Muse Token untuk langganan AI tools hemat biaya.",
          "Hemat hingga 60% budget tools AI bulanan tim Anda dibanding tagihan USD individual. Bayar mudah pakai QRIS lokal atau BNB/USDT BEP20.",
          "Khawatir akun bermasalah tengah malam? Sistem otomatis & garansi penggantian aktif menjaga workflow kerja Anda tetap jalan tanpa drama.",
          "Akses bundle AI Tools, Canva & Streaming favorit dalam satu dashboard + Reseller API siap pakai. Klaim ketersediaan stok hari ini.",
        ],
        headlines: [
          clampStr(headline || "Akun AI & Streaming Aktif 15 Detik", 40),
          "Bayar Pakai QRIS & USDT Tanpa Ribet",
          "ChatGPT Claude Canva Otomatis 24 Jam",
          "Hemat Biaya Tools AI Hingga 60%",
          "Pengiriman Instan <15 Detik + API",
        ],
        descriptions: [
          "Otomatisasi pengiriman 24/7 via QRIS & BEP20.",
          "Tersedia harga eceran & Reseller API instan.",
        ],
      };

  const pmaxShortCandidates = isMitra
    ? [
        "Daftar Driver Online Cepat",
        "Portal Kemitraan Ojol ID",
        "Pra-Registrasi Gojek & Grab",
        "Daftar Maxim Driver Terbaru",
        "Syarat Kurir Shopee Driver",
        "Form Ringan Ramah Semua HP",
        "Cek Alur Verifikasi Driver",
        "Daftar Driver Dari Browser",
        "Panduan Berkas Driver Lengkap",
        "Aktivasi Kemitraan Terpandu",
        "1 Portal 4 Platform Ojol",
        "Cek Kuota Driver Wilayahmu",
        "Daftar Mitra Motor & Mobil",
        "Proses Pra-Daftar Cepat",
        "DaftarMitra ID Online 24 Jam",
      ]
    : [
        "Akun AI Aktif Dalam 15 Detik",
        "Beli ChatGPT & Claude QRIS",
        "Tanpa Kartu Kredit Luar",
        "Canva & Streaming Siap Pakai",
        "Proses Otomatis Cloud 24/7",
        "DeepOcean Muse Digital Store",
        "Bayar QRIS & USDT Instan",
        "Reseller API Produk Digital",
        "Hemat Biaya Tools AI Bulanan",
        "Stok Real-Time Siap Kirim",
        "Muse Token Ekosistem Resmi",
        "Checkout Cepat Kurang 15s",
        "Support AI Workflow Modern",
        "Garansi Aktivasi Terverifikasi",
        "Mulai Pakai Hari Ini",
      ];

  const pmaxLongCandidates = isMitra
    ? [
        "Portal Pra-Registrasi Mitra Driver Gojek, Grab, Maxim & Shopee Driver Online",
        "Siapkan Dokumen Kemitraan Driver Online Dengan Checklist Resmi & Cepat Dari HP",
        "Daftar Menjadi Mitra Driver Ojek Online & Kurir Makanan Tanpa Halaman Berat",
        "Panduan Lengkap Persyaratan Kemitraan Driver Motor Dan Mobil Terbaru Indonesia",
        "Amankan Slot Pendaftaran Driver Wilayah Prioritas Di DaftarMitra ID Sekarang",
      ]
    : [
        "Akses ChatGPT, Claude, Canva & Streaming Otomatis Kurang Dari 15 Detik Via QRIS",
        "Marketplace Tools AI & Produk Digital Indonesia Tanpa Kartu Kredit Internasional",
        "Integrasikan Reseller API DeepOcean Muse Untuk Pengiriman Otomatis 24 Jam Nonstop",
        "Hemat Biaya Langganan AI & Hiburan Digital Dengan Pembayaran Lokal QRIS & USDT",
        "Tingkatkan Produktivitas Kerja Menggunakan Akses AI Premium Pengiriman Instan",
      ];

  const pmaxDescCandidates = isMitra
    ? [
        "Daftar mitra Gojek, Grab, Maxim & Shopee Driver dari 1 portal cepat.",
        "Halaman ringan kompatibel semua HP. Cek kelengkapan berkas & daftar hari ini.",
        "Panduan alur pra-registrasi kemitraan pengemudi motor dan mobil terbaru.",
        "Ajukan pra-registrasi mitra driver wilayah Anda dalam hitungan menit.",
      ]
    : [
        "Pengiriman akun AI, Canva & Streaming otomatis <15 detik. Bayar QRIS/USDT.",
        "Tanpa ribet kartu kredit luar negeri. Akses dashboard & Reseller API 24/7.",
        "Solusi hemat langganan AI tools untuk kreator, mahasiswa & tim startup ID.",
        "Order otomatis diproses cloud seketika setelah pembayaran terkonfirmasi.",
      ];

  const googlePmaxAssetGroup = {
    assetGroupName: campaignName || (isMitra ? "PMax - DaftarMitra Driver ID" : "PMax - DeepOcean Muse AI & Digital"),
    finalUrl: baseUrl,
    businessName: isMitra ? "DaftarMitra ID" : "DeepOcean Muse",
    shortHeadlines: pmaxShortCandidates.map((s) => clampStr(s, 30)),
    longHeadlines: pmaxLongCandidates.map((s) => clampStr(s, 90)),
    descriptions: pmaxDescCandidates.map((s) => clampStr(s, 90)),
    searchThemes: isMitra
      ? [
          "daftar gojek driver online",
          "cara daftar grab driver",
          "daftar maxim driver motor",
          "pendaftaran shopee food driver",
          "syarat daftar mitra ojol",
          "loker kurir makanan motor",
          "daftar grab car online",
          "cek kuota pendaftaran gojek",
          "daftar mitra kurir instan",
          kw,
        ]
      : [
          "beli akun chatgpt plus qris",
          "langganan claude pro indonesia",
          "akun canva pro murah",
          "youtube premium instan qris",
          "toko akun ai otomatis",
          "api reseller produk digital",
          "bayar chatgpt tanpa kartu kredit",
          "vpn premium bayar qris",
          "tools ai untuk produktivitas",
          kw,
        ],
    audienceSignals: isMitra
      ? ["Custom Segment: Pencari kerja kurir/driver 30 hari", "Minat: Transportasi online & logistik", "Geo: Jawa, Sumatra, Bali (HP Android mid/entry)"]
      : ["Custom Segment: Software developers & AI early adopters", "Minat: SaaS, AI tools, UI/UX, E-commerce", "Geo: Kota Tier-1 & Tier-2 Indonesia"],
    negativeKeywordsShield: ["gratis", "crack", "mod apk", "bajakan", "penipuan", "loker palsu", "phishing", "reseller ilegal"],
  };

  const tiktokSparkPack = {
    ugcScripts: [
      {
        angle: "1. Speed Proof / Screen Record (15s)",
        hook_0_3s: isMitra
          ? "POV: Daftar mitra driver tanpa error muter-muter di HP kentang!"
          : "POV: Checkout AI tool jam 2 pagi, kurang dari 15 detik langsung aktif!",
        demo_3_11s: isMitra
          ? "Rekam layar HP isi formulir pra-registrasi di DaftarMitra, tampilkan ringkas syarat SIM/STNK/SKCK agar langsung lolos."
          : "Rekam layar scan QRIS di muse.deepocean.studio, tunjukkan timer stopwatch <15 detik hingga order sukses tampil di layar.",
        cta_11_15s: "Klik link kuning / tombol di kiri bawah sebelum slot minggu ini penuh!",
      },
      {
        angle: "2. Myth Busting / Cost Comparison (18s)",
        hook_0_3s: isMitra
          ? "Masih bingung bedanya daftar Gojek, Grab, atau Maxim tahun ini?"
          : "Stop bayar langganan USD mahal pakai kartu kredit kalau bisa QRIS hemat!",
        demo_3_11s: "Perbandingan visual split-screen kolom kiri (cara lama ribet) vs kolom kanan (alur cepat di web).",
        cta_11_15s: "Simpan video ini & cek detailnya lewat tombol di bawah sekarang.",
      },
      {
        angle: "3. Direct Problem-Solution Talking Head (15s)",
        hook_0_3s: clampStr(primaryText || metaDcoVariants.primaryTexts[0], 78),
        demo_3_11s: "Jelaskan 3 keunggulan utama dengan subtitle tebal 4-5 kata per cut setiap 2 detik.",
        cta_11_15s: `Langsung buka ${cleanDomain} lewat tombol di profil/bawah video.`,
      },
    ],
    sparkChecklist: [
      "Upload video .mp4 9:16 (1080x1920) ke MinIO S3 lewat Tab 1 lalu aktifkan Video Code Spark Ads di TikTok Business Center.",
      "Pastikan 3 detik pertama bebas watermark platform lain & memiliki text-hook kontras tinggi di area aman tengah.",
      "Pantau Thumbstop >= 28% & Hold Rate >= 14% pada Tab 4 Guardrail sebelum menaikkan budget +15%.",
    ],
  };

  return {
    ok: true,
    brandDomain: cleanDomain,
    metaDcoVariants,
    googlePmaxAssetGroup,
    tiktokSparkPack,
  };
}

// 4. Live Meta Interest & Geolocation Search
export async function searchMetaTargeting(config, { type = "interest", q = "", countryCode = "ID", limit = 12 } = {}) {
  const token = String(config?.metaAccessToken || "").trim();
  const version = config?.metaGraphVersion || "v25.0";
  const query = String(q || "").trim();
  if (!token) {
    return { ok: false, error: "META_ACCESS_TOKEN belum terhubung", items: [] };
  }
  if (!query) {
    return { ok: false, error: "Query pencarian targeting kosong", items: [] };
  }

  const maxLimit = Math.min(25, Math.max(1, Number(limit || 12)));
  const encTok = encodeURIComponent(token);
  const encQ = encodeURIComponent(query);
  const isGeo = type === "city" || type === "geo";

  const url = isGeo
    ? `https://graph.facebook.com/${version}/search?type=adgeolocation&location_types=${encodeURIComponent('["city","region"]')}&country_code=${encodeURIComponent(countryCode)}&q=${encQ}&limit=${maxLimit}&access_token=${encTok}`
    : `https://graph.facebook.com/${version}/search?type=adinterest&q=${encQ}&locale=id_ID&limit=${maxLimit}&access_token=${encTok}`;

  const { ok, status, body } = await graphFetch(url);
  if (!ok) {
    return { ok: false, status, error: body.error?.message || "Meta targeting search error", items: [] };
  }

  const items = (body.data || []).map((row) =>
    isGeo
      ? {
          key: String(row.key || ""),
          name: row.name || "",
          type: row.type || "city",
          region: row.region || "",
          countryCode: row.country_code || countryCode,
        }
      : {
          id: String(row.id || ""),
          name: row.name || "",
          audienceSizeLower: row.audience_size_lower_bound ?? null,
          audienceSizeUpper: row.audience_size_upper_bound ?? null,
          topic: row.topic || "",
        }
  );

  return { ok: true, type: isGeo ? "city" : "interest", count: items.length, items };
}

// 5. Live Meta Ads Manager Campaign Control Tower Reader
export async function fetchLiveMetaCampaigns(config, adAccountId = "") {
  const token = String(config?.metaAccessToken || "").trim();
  const version = config?.metaGraphVersion || "v25.0";
  const acct = normalizeAcctId(adAccountId || config?.metaAdAccountId);

  if (!token || !acct) {
    return { ok: false, error: "Meta token atau Ad Account belum terkonfigurasi", campaigns: [] };
  }

  const encTok = encodeURIComponent(token);
  const campUrl = `https://graph.facebook.com/${version}/${encodeURIComponent(acct)}/campaigns?fields=id,name,status,effective_status,objective,daily_budget,lifetime_budget,bid_strategy,created_time&limit=25&access_token=${encTok}`;
  const insUrl = `https://graph.facebook.com/${version}/${encodeURIComponent(acct)}/insights?level=campaign&date_preset=maximum&fields=campaign_id,campaign_name,spend,impressions,clicks,ctr,cpc,frequency,actions,purchase_roas&limit=50&access_token=${encTok}`;

  const [campRes, insRes] = await Promise.all([graphFetch(campUrl), graphFetch(insUrl)]);
  if (!campRes.ok) {
    return {
      ok: false,
      status: campRes.status,
      adAccountId: acct,
      error: campRes.body.error?.message || "Failed loading Meta campaigns",
      campaigns: [],
    };
  }

  const insMap = new Map();
  if (insRes.ok && Array.isArray(insRes.body.data)) {
    for (const row of insRes.body.data) {
      if (row.campaign_id) insMap.set(String(row.campaign_id), row);
    }
  }

  const campaigns = (campRes.body.data || []).map((c) => {
    const ins = insMap.get(String(c.id)) || {};
    const convAction = (ins.actions || []).find((a) =>
      ["purchase", "lead", "complete_registration", "offsite_conversion.fb_pixel_purchase"].includes(a.action_type)
    );
    const roasVal = Array.isArray(ins.purchase_roas) ? Number(ins.purchase_roas[0]?.value || 0) : 0;
    return {
      id: String(c.id),
      name: c.name || "",
      status: c.status || "PAUSED",
      effectiveStatus: c.effective_status || c.status || "PAUSED",
      objective: c.objective || "",
      dailyBudgetIdr: c.daily_budget ? Number(c.daily_budget) : null,
      lifetimeBudgetIdr: c.lifetime_budget ? Number(c.lifetime_budget) : null,
      bidStrategy: c.bid_strategy || null,
      createdTime: c.created_time || null,
      insights: {
        spend: Number(ins.spend || 0),
        impressions: Number(ins.impressions || 0),
        clicks: Number(ins.clicks || 0),
        ctr: Number(ins.ctr || 0),
        cpc: Number(ins.cpc || 0),
        frequency: Number(ins.frequency || 0),
        conversions: Number(convAction?.value || 0),
        roas: roasVal,
      },
    };
  });

  return { ok: true, adAccountId: acct, count: campaigns.length, campaigns };
}

// 6. Live Meta Campaign / AdSet Mutator (Pause, Activate, Scale +15%, Trim -20%, Clone A/B)
export async function mutateLiveMetaObject(config, { objectId = "", action = "", dailyBudgetIdr = 0, copySuffix = "A/B Split Test" } = {}) {
  const token = String(config?.metaAccessToken || "").trim();
  const version = config?.metaGraphVersion || "v25.0";
  const targetId = String(objectId || "").trim();
  const act = String(action || "").trim().toUpperCase();

  if (!token || !targetId) {
    return { ok: false, error: "META_ACCESS_TOKEN atau objectId tidak boleh kosong" };
  }

  const encTok = encodeURIComponent(token);

  if (act === "PAUSE" || act === "ACTIVATE") {
    const newStatus = act === "ACTIVATE" ? "ACTIVE" : "PAUSED";
    const { ok, status, body } = await graphFetch(
      `https://graph.facebook.com/${version}/${encodeURIComponent(targetId)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus, access_token: token }),
      }
    );
    return { ok, status, action: act, objectId: targetId, result: ok ? { status: newStatus, ...body } : body };
  }

  if (act === "CLONE_AB") {
    const { ok, status, body } = await graphFetch(
      `https://graph.facebook.com/${version}/${encodeURIComponent(targetId)}/copies`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deep_copy: true,
          status_option: "PAUSED",
          rename_options: JSON.stringify({ rename_suffix: ` - ${copySuffix}` }),
          access_token: token,
        }),
      },
      25000
    );
    return { ok, status, action: act, objectId: targetId, result: body };
  }

  if (act === "UPDATE_BUDGET" || act === "SCALE_PLUS_15" || act === "TRIM_MINUS_20") {
    const factor = act === "SCALE_PLUS_15" ? 1.15 : act === "TRIM_MINUS_20" ? 0.8 : 1;
    const objRes = await graphFetch(
      `https://graph.facebook.com/${version}/${encodeURIComponent(targetId)}?fields=id,name,daily_budget&access_token=${encTok}`
    );

    const targets = [];
    if (objRes.ok && objRes.body.daily_budget) {
      targets.push({ id: targetId, currentBudget: Number(objRes.body.daily_budget) });
    } else if (act === "UPDATE_BUDGET" && Number(dailyBudgetIdr) > 0) {
      // Check if it has adsets when campaign is ABO
      const asRes = await graphFetch(
        `https://graph.facebook.com/${version}/${encodeURIComponent(targetId)}/adsets?fields=id,name,daily_budget&limit=5&access_token=${encTok}`
      );
      if (asRes.ok && Array.isArray(asRes.body.data) && asRes.body.data.length > 0) {
        for (const as of asRes.body.data) {
          targets.push({ id: String(as.id), currentBudget: Number(as.daily_budget || dailyBudgetIdr) });
        }
      } else {
        targets.push({ id: targetId, currentBudget: Number(dailyBudgetIdr) });
      }
    } else {
      // Campaign may be ABO; find its AdSets and scale/trim each AdSet cleanly
      const asRes = await graphFetch(
        `https://graph.facebook.com/${version}/${encodeURIComponent(targetId)}/adsets?fields=id,name,daily_budget&limit=10&access_token=${encTok}`
      );
      for (const as of asRes.body?.data || []) {
        if (as.daily_budget) {
          targets.push({ id: String(as.id), currentBudget: Number(as.daily_budget) });
        }
      }
    }

    if (targets.length === 0) {
      return { ok: false, action: act, objectId: targetId, error: "Tidak ditemukan daily_budget pada Campaign maupun AdSet-nya" };
    }

    const mutations = [];
    for (const t of targets) {
      const rawBudget = act === "UPDATE_BUDGET" && Number(dailyBudgetIdr) > 0 ? Number(dailyBudgetIdr) : Math.round(t.currentBudget * factor);
      const boundedBudget = Math.min(50000000, Math.max(20000, rawBudget));
      const upd = await graphFetch(
        `https://graph.facebook.com/${version}/${encodeURIComponent(t.id)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ daily_budget: boundedBudget, access_token: token }),
        }
      );
      mutations.push({ id: t.id, previousBudgetIdr: t.currentBudget, newBudgetIdr: boundedBudget, ok: upd.ok, body: upd.body });
    }
    return {
      ok: mutations.every((m) => m.ok),
      action: act,
      objectId: targetId,
      result: { updatedCount: mutations.length, mutations },
    };
  }

  return { ok: false, error: `Action tidak dikenal: ${action}` };
}

// 7. Custom Retargeting & Lookalike Audience Builder
export async function listMetaCustomAudiences(config, adAccountId = "") {
  const token = String(config?.metaAccessToken || "").trim();
  const version = config?.metaGraphVersion || "v25.0";
  const acct = normalizeAcctId(adAccountId || config?.metaAdAccountId);

  if (!token || !acct) {
    return { ok: false, error: "META_ACCESS_TOKEN atau Ad Account belum terkonfigurasi", audiences: [] };
  }

  const url = `https://graph.facebook.com/${version}/${encodeURIComponent(acct)}/customaudiences?fields=id,name,subtype,description,time_created&limit=30&access_token=${encodeURIComponent(token)}`;
  const { ok, status, body } = await graphFetch(url);
  if (!ok) {
    return { ok: false, status, adAccountId: acct, error: body.error?.message || "Gagal memuat Custom Audiences", audiences: [] };
  }
  return { ok: true, adAccountId: acct, count: (body.data || []).length, audiences: body.data || [] };
}

export async function createMetaProAudience(config, payload = {}) {
  const token = String(config?.metaAccessToken || "").trim();
  const version = config?.metaGraphVersion || "v25.0";
  const acct = normalizeAcctId(payload.adAccountId || config?.metaAdAccountId);
  const kind = String(payload.kind || "WEBSITE_PIXEL").toUpperCase();
  const name = String(payload.name || `Cloud Audience ${kind}`).trim();

  if (!token || !acct) {
    return { ok: false, error: "META_ACCESS_TOKEN atau Ad Account belum terkonfigurasi" };
  }

  const createEndpoint = `https://graph.facebook.com/${version}/${encodeURIComponent(acct)}/customaudiences`;

  if (kind === "WEBSITE_PIXEL") {
    const pixelId = String(payload.pixelId || config?.metaPixelId || "").trim();
    if (!pixelId) return { ok: false, error: "Pixel ID wajib diisi untuk Website Pixel Retargeting Audience" };
    const days = Math.min(180, Math.max(1, Number(payload.retentionDays || 30)));
    const urlContains = String(payload.urlContains || "").trim();
    const ruleObj = {
      inclusions: {
        operator: "or",
        rules: [
          {
            event_sources: [{ id: pixelId, type: "pixel" }],
            retention_seconds: days * 86400,
            filter: urlContains
              ? { operator: "and", filters: [{ field: "url", operator: "i_contains", value: urlContains }] }
              : { operator: "and", filters: [{ field: "event", operator: "eq", value: String(payload.eventName || "PageView") }] },
          },
        ],
      },
    };
    const { ok, status, body } = await graphFetch(createEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        subtype: "WEBSITE",
        description: payload.description || `Website retargeting (${days}d)`,
        retention_days: days,
        pixel_id: pixelId,
        prefill: true,
        rule: JSON.stringify(ruleObj),
        access_token: token,
      }),
    });
    return { ok, status, kind, adAccountId: acct, result: body };
  }

  if (kind === "CUSTOMER_LIST") {
    const emails = Array.isArray(payload.emails)
      ? payload.emails
      : String(payload.rawLines || "")
          .split(/[\r\n,;]+/)
          .map((s) => s.trim())
          .filter(Boolean);
    const phones = Array.isArray(payload.phones) ? payload.phones : [];

    const rows = [];
    for (const em of emails) {
      if (em.includes("@")) {
        const h = sha256Normalized(em);
        if (h) rows.push([h, ""]);
      } else {
        const cleanPh = em.replace(/\D+/g, "");
        if (cleanPh.length >= 8) rows.push(["", sha256Normalized(cleanPh)]);
      }
    }
    for (const ph of phones) {
      const cleanPh = String(ph).replace(/\D+/g, "");
      if (cleanPh.length >= 8) rows.push(["", sha256Normalized(cleanPh)]);
    }

    const audRes = await graphFetch(createEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        subtype: "CUSTOM",
        customer_file_source: "USER_PROVIDED_ONLY",
        description: payload.description || "SHA-256 First-Party Customer Audience",
        access_token: token,
      }),
    });
    if (!audRes.ok || !audRes.body.id) {
      return { ok: false, status: audRes.status, kind, adAccountId: acct, error: audRes.body.error?.message || "Gagal membuat audience", result: audRes.body };
    }

    let uploadRes = { ok: true, skippedEmptyRows: true };
    if (rows.length > 0) {
      uploadRes = await graphFetch(`https://graph.facebook.com/${version}/${encodeURIComponent(audRes.body.id)}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payload: { schema: ["EMAIL", "PHONE"], data: rows },
          access_token: token,
        }),
      });
    }
    return { ok: true, kind, audienceId: audRes.body.id, hashedRecordsUploaded: rows.length, uploadResult: uploadRes.body || uploadRes };
  }

  if (kind === "LOOKALIKE") {
    const originId = String(payload.originAudienceId || "").trim();
    if (!originId) return { ok: false, error: "originAudienceId wajib dipilih untuk membuat Lookalike Audience" };
    const ratio = Math.min(0.2, Math.max(0.01, Number(payload.ratioPct || 1) / 100));

    let res = await graphFetch(createEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        subtype: "LOOKALIKE",
        origin_audience_id: originId,
        lookalike_spec: JSON.stringify({ type: "similarity", ratio }),
        access_token: token,
      }),
    });

    // Some pre-v27 Meta API endpoints still ask for country inside lookalike_spec; fall back gracefully if requested
    if (!res.ok && /country|location_spec/i.test(res.body?.error?.message || "")) {
      res = await graphFetch(createEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          subtype: "LOOKALIKE",
          origin_audience_id: originId,
          lookalike_spec: JSON.stringify({ type: "similarity", ratio, country: String(payload.countryCode || "ID") }),
          access_token: token,
        }),
      });
    }
    return { ok: res.ok, status: res.status, kind, adAccountId: acct, result: res.body };
  }

  return { ok: false, error: `Jenis audience tidak didukung: ${kind}` };
}

// 8. Competitor Ad Spy & Landing Teardown (SearXNG + OpenSERP + Crawl4AI + Browserless Fallback + Ad Library Links)
export async function spyCompetitorAds(config, { keyword = "", brandDomain = "" } = {}) {
  const cleanKw = String(keyword || (String(brandDomain).includes("daftarmitra") ? "daftar mitra driver gojek online" : "beli akun chatgpt plus qris")).trim();
  const serp = await handleSerperBridgeSearch(config, { q: cleanKw, page: 1 }).catch(() => ({ organic: [] }));
  const organic = Array.isArray(serp?.organic) ? serp.organic.slice(0, 6) : [];

  const targetHost = String(brandDomain || "").replace(/^https?:\/\//, "");
  const topCompetitor = organic.find((r) => r.link && !r.link.includes(targetHost || "example-none"));
  let competitorTeardown = null;

  if (topCompetitor?.link) {
    const crawlCandidates = [
      config?.crawl4aiUrl,
      "https://crawl4ai-production-295e66a1.up.railway.app",
    ].filter(Boolean);

    for (const cBase of [...new Set(crawlCandidates)]) {
      const cHeaders = { "Content-Type": "application/json" };
      if (config?.crawl4aiToken) cHeaders.Authorization = `Bearer ${config.crawl4aiToken}`;
      try {
        const cRes = await graphFetch(
          `${cBase.replace(/\/+$/, "")}/md`,
          { method: "POST", headers: cHeaders, body: JSON.stringify({ url: topCompetitor.link, f: "fit" }) },
          9000
        );
        if (cRes.ok) {
          const md = String(cRes.body.markdown || cRes.body.result || "");
          if (md.trim().length > 40) {
            competitorTeardown = {
              engine: "crawl4ai",
              url: topCompetitor.link,
              wordCount: md.trim().split(/\s+/).length,
              headings: (md.match(/^#{1,3}\s+.+$/gm) || []).slice(0, 8),
            };
            break;
          }
        }
      } catch {
        // try next endpoint or Browserless fallback
      }
    }

    if (!competitorTeardown && config?.browserlessUrl && config?.browserlessToken) {
      try {
        const blRes = await fetch(
          `${config.browserlessUrl.replace(/\/+$/, "")}/content?token=${encodeURIComponent(config.browserlessToken)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: topCompetitor.link, gotoOptions: { waitUntil: "domcontentloaded", timeout: 10000 } }),
            signal: AbortSignal.timeout(12000),
          }
        );
        if (blRes.ok) {
          const domHtml = await blRes.text();
          const title = (domHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "").trim();
          const headings = [...domHtml.matchAll(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/gi)]
            .map((m) => m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim())
            .filter(Boolean)
            .slice(0, 8);
          const ctaTexts = [...domHtml.matchAll(/<(?:button|a)[^>]*>([\s\S]*?)<\/(?:button|a)>/gi)]
            .map((m) => m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim())
            .filter((t) => t.length >= 4 && t.length <= 40)
            .slice(0, 6);
          competitorTeardown = {
            engine: "browserless_chromium",
            url: topCompetitor.link,
            title,
            headings,
            ctaButtons: ctaTexts,
          };
        }
      } catch {
        competitorTeardown = { url: topCompetitor.link, note: "Crawl4AI & Browserless fallback skipped" };
      }
    }
  }

  return {
    ok: true,
    keyword: cleanKw,
    adLibraries: {
      metaAdLibraryUrl: `https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=ID&q=${encodeURIComponent(cleanKw)}`,
      googleAdsTransparencyUrl: `https://adstransparency.google.com/?region=ID&text=${encodeURIComponent(cleanKw)}`,
      tiktokCreativeCenterUrl: `https://ads.tiktok.com/business/creativecenter/inspiration/topads/pc/en?region=ID`,
    },
    competitorAngles: organic.map((r) => ({
      position: r.position,
      title: r.title,
      link: r.link,
      hookSnippet: clampStr(r.snippet || "", 160),
    })),
    competitorTeardown,
  };
}

// 9. Multi-Account Billing, Spend Cap & Pixel Health Diagnostics
const STATUS_LABELS = {
  1: "ACTIVE",
  2: "DISABLED",
  3: "UNSETTLED (Pembayaran Tertunggak)",
  7: "PENDING_RISK_REVIEW",
  8: "PENDING_SETTLEMENT",
  9: "IN_GRACE_PERIOD",
  100: "PENDING_CLOSURE",
  101: "CLOSED",
};

export async function diagnoseAllMetaAdAccounts(config) {
  const token = String(config?.metaAccessToken || "").trim();
  const version = config?.metaGraphVersion || "v25.0";
  if (!token) {
    return { ok: false, error: "META_ACCESS_TOKEN belum terhubung", accounts: [] };
  }

  const rawIds = [
    config?.metaAdAccountId,
    ...(Array.isArray(config?.metaAdAccountsCatalog) ? config.metaAdAccountsCatalog.map((a) => a.id) : []),
  ]
    .map(normalizeAcctId)
    .filter(Boolean);
  const uniqueIds = [...new Set(rawIds)];

  const encTok = encodeURIComponent(token);
  const fields = "id,name,account_status,disable_reason,amount_spent,spend_cap,balance,currency,timezone_name,adspixels{id,name,last_fired_time}";

  const checks = await Promise.all(
    uniqueIds.map(async (acctId) => {
      const { ok, status, body } = await graphFetch(
        `https://graph.facebook.com/${version}/${encodeURIComponent(acctId)}?fields=${encodeURIComponent(fields)}&access_token=${encTok}`
      );
      if (!ok) {
        return { id: acctId, ok: false, httpStatus: status, error: body.error?.message || "Diagnostic error" };
      }
      const spent = Number(body.amount_spent || 0);
      const cap = Number(body.spend_cap || 0);
      const balance = Number(body.balance || 0);
      const acctStatus = Number(body.account_status || 0);
      const isSpendCapBlocked = cap > 0 && spent >= cap;
      const spendCapPct = cap > 0 ? Number(((spent / cap) * 100).toFixed(1)) : 0;

      const alerts = [];
      if (isSpendCapBlocked) {
        alerts.push(
          `BLOCKED_BY_SPEND_CAP: Pengeluaran (${spent.toLocaleString("id-ID")} ${body.currency}) sudah menyentuh 100% batas Spend Cap (${cap.toLocaleString("id-ID")} ${body.currency}). Reset atau hapus Spend Cap agar iklan bisa jalan!`
        );
      } else if (cap > 0 && spendCapPct >= 85) {
        alerts.push(`WARNING_SPEND_CAP: Pemakaian sudah ${spendCapPct}% dari batas Spend Cap.`);
      }
      if (acctStatus !== 1) {
        alerts.push(`ACCOUNT_NOT_ACTIVE: Status ${STATUS_LABELS[acctStatus] || acctStatus} (disable_reason=${body.disable_reason ?? 0}).`);
      }

      return {
        id: String(body.id || acctId),
        ok: true,
        isDefaultSelected: String(body.id || acctId) === normalizeAcctId(config?.metaAdAccountId),
        name: body.name || acctId,
        accountStatus: acctStatus,
        statusLabel: STATUS_LABELS[acctStatus] || String(acctStatus),
        disableReason: Number(body.disable_reason || 0),
        currency: body.currency || "IDR",
        timezoneName: body.timezone_name || "",
        amountSpent: spent,
        spendCap: cap,
        balance,
        spendCapPct,
        isSpendCapBlocked,
        pixels: (body.adspixels?.data || []).map((px) => ({
          id: String(px.id || ""),
          name: px.name || "",
          lastFiredTime: px.last_fired_time || null,
        })),
        alerts,
      };
    })
  );

  return {
    ok: true,
    count: checks.length,
    activeAccountAlertCount: checks.filter((c) => c.isDefaultSelected && c.alerts?.length > 0).length,
    accounts: checks,
  };
}

// 10. Account Spend Cap Reset / Delete / Set
export async function updateMetaAccountSpendCap(config, { adAccountId = "", action = "RESET", newSpendCapIdr = 0 } = {}) {
  const token = String(config?.metaAccessToken || "").trim();
  const version = config?.metaGraphVersion || "v25.0";
  const acct = normalizeAcctId(adAccountId || config?.metaAdAccountId);
  const act = String(action || "RESET").toUpperCase();

  if (!token || !acct) {
    return { ok: false, error: "META_ACCESS_TOKEN atau Ad Account ID kosong" };
  }

  const payload = { access_token: token };
  if (act === "DELETE") {
    payload.spend_cap_action = "DELETE";
  } else if (act === "RESET") {
    payload.spend_cap_action = "RESET";
  } else if (act === "SET") {
    const capVal = Math.max(100000, Number(newSpendCapIdr || 0));
    payload.spend_cap = capVal;
  } else {
    return { ok: false, error: `Spend cap action tidak dikenal: ${action}` };
  }

  const { ok, status, body } = await graphFetch(
    `https://graph.facebook.com/${version}/${encodeURIComponent(acct)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
  return { ok, status, adAccountId: acct, action: act, result: body };
}

// 11. Pre-Launch Reach & Delivery Estimator
export async function estimateMetaDelivery(
  config,
  {
    adAccountId = "",
    optimizationGoal = "LINK_CLICKS",
    countries = ["ID"],
    cities = [],
    interests = [],
    ageMin = 18,
    ageMax = 55,
    gender = "all",
  } = {}
) {
  const token = String(config?.metaAccessToken || "").trim();
  const version = config?.metaGraphVersion || "v25.0";
  const acct = normalizeAcctId(adAccountId || config?.metaAdAccountId);

  if (!token || !acct) {
    return { ok: false, error: "META_ACCESS_TOKEN atau Ad Account belum terkonfigurasi" };
  }

  const targetingSpec = {
    geo_locations:
      Array.isArray(cities) && cities.length > 0
        ? { cities: cities.map((c) => ({ key: String(c.key || c), radius: 25, distance_unit: "kilometer" })) }
        : { countries: Array.isArray(countries) && countries.length ? countries : ["ID"] },
    age_min: Math.max(18, Math.min(65, Number(ageMin || 18))),
    age_max: Math.max(18, Math.min(65, Number(ageMax || 55))),
  };
  if (gender === "male") targetingSpec.genders = [1];
  else if (gender === "female") targetingSpec.genders = [2];
  if (Array.isArray(interests) && interests.length > 0) {
    targetingSpec.flexible_spec = [{ interests: interests.map((i) => ({ id: String(i.id), name: i.name || "" })) }];
  }

  const url =
    `https://graph.facebook.com/${version}/${encodeURIComponent(acct)}/delivery_estimate` +
    `?optimization_goal=${encodeURIComponent(optimizationGoal)}` +
    `&targeting_spec=${encodeURIComponent(JSON.stringify(targetingSpec))}` +
    `&access_token=${encodeURIComponent(token)}`;

  const { ok, status, body } = await graphFetch(url);
  if (!ok) {
    return { ok: false, status, adAccountId: acct, error: body.error?.message || "Delivery estimate gagal" };
  }
  const est = (body.data || [])[0] || {};
  return {
    ok: true,
    adAccountId: acct,
    optimizationGoal,
    mauLowerBound: est.estimate_mau_lower_bound ?? null,
    mauUpperBound: est.estimate_mau_upper_bound ?? null,
    dauEstimate: est.estimate_dau ?? null,
    dailyOutcomesCurve: Array.isArray(est.daily_outcomes_curve) ? est.daily_outcomes_curve.slice(0, 12) : [],
    targetingSpec,
  };
}

// 12. 4-Dimension Granular Breakdown Analytics (Placement, Age/Gender, Hourly, Province)
const BREAKDOWN_MAP = {
  placement: "publisher_platform,platform_position",
  age_gender: "age,gender",
  hourly: "hourly_stats_aggregated_by_advertiser_time_zone",
  region: "region",
};

export async function fetchMetaInsightsBreakdown(
  config,
  { adAccountId = "", dimension = "placement", datePreset = "maximum" } = {}
) {
  const token = String(config?.metaAccessToken || "").trim();
  const version = config?.metaGraphVersion || "v25.0";
  const acct = normalizeAcctId(adAccountId || config?.metaAdAccountId);
  const dim = BREAKDOWN_MAP[dimension] ? dimension : "placement";
  const breakdowns = BREAKDOWN_MAP[dim];

  if (!token || !acct) {
    return { ok: false, error: "META_ACCESS_TOKEN atau Ad Account belum terkonfigurasi", rows: [] };
  }

  const url =
    `https://graph.facebook.com/${version}/${encodeURIComponent(acct)}/insights` +
    `?date_preset=${encodeURIComponent(datePreset)}` +
    `&fields=spend,impressions,clicks,ctr,cpc,actions,cost_per_action_type,purchase_roas` +
    `&breakdowns=${encodeURIComponent(breakdowns)}` +
    `&limit=50&access_token=${encodeURIComponent(token)}`;

  const { ok, status, body } = await graphFetch(url);
  if (!ok) {
    return { ok: false, status, adAccountId: acct, dimension: dim, error: body.error?.message || "Gagal memuat breakdown", rows: [] };
  }

  const rows = (body.data || [])
    .map((r) => {
      const convAction = (r.actions || []).find((a) =>
        ["purchase", "lead", "complete_registration", "offsite_conversion.fb_pixel_purchase"].includes(a.action_type)
      );
      return {
        publisher_platform: r.publisher_platform || null,
        platform_position: r.platform_position || null,
        age: r.age || null,
        gender: r.gender || null,
        hourly: r.hourly_stats_aggregated_by_advertiser_time_zone || null,
        region: r.region || null,
        spend: Number(r.spend || 0),
        impressions: Number(r.impressions || 0),
        clicks: Number(r.clicks || 0),
        ctr: Number(Number(r.ctr || 0).toFixed(2)),
        cpc: Number(Number(r.cpc || 0).toFixed(2)),
        conversions: Number(convAction?.value || 0),
      };
    })
    .sort((a, b) => b.clicks - a.clicks || b.ctr - a.ctr);

  return { ok: true, adAccountId: acct, dimension: dim, datePreset, count: rows.length, rows };
}

// 13. Full Hierarchy Reader (AdSets / Ads with Creatives) & Parallel Bulk Mutator
export async function fetchMetaHierarchy(config, { adAccountId = "", level = "adsets", campaignId = "" } = {}) {
  const token = String(config?.metaAccessToken || "").trim();
  const version = config?.metaGraphVersion || "v25.0";
  const acct = normalizeAcctId(adAccountId || config?.metaAdAccountId);
  const targetLevel = level === "ads" ? "ads" : "adsets";

  if (!token || !acct) {
    return { ok: false, error: "META_ACCESS_TOKEN atau Ad Account belum terkonfigurasi", items: [] };
  }

  const fields =
    targetLevel === "ads"
      ? "id,name,adset_id,campaign_id,status,effective_status,creative{id,name,thumbnail_url,title,body}"
      : "id,name,campaign_id,status,effective_status,daily_budget,optimization_goal,bid_strategy,start_time,end_time";
  const parentNode = campaignId ? encodeURIComponent(campaignId) : encodeURIComponent(acct);

  const { ok, status, body } = await graphFetch(
    `https://graph.facebook.com/${version}/${parentNode}/${targetLevel}?fields=${encodeURIComponent(fields)}&limit=30&access_token=${encodeURIComponent(token)}`
  );
  if (!ok) {
    return { ok: false, status, adAccountId: acct, level: targetLevel, error: body.error?.message || "Gagal memuat hierarchy", items: [] };
  }
  return { ok: true, adAccountId: acct, level: targetLevel, count: (body.data || []).length, items: body.data || [] };
}

export async function bulkMutateMetaObjects(config, { objectIds = [], action = "PAUSE" } = {}) {
  const ids = (Array.isArray(objectIds) ? objectIds : []).map((id) => String(id).trim()).filter(Boolean);
  if (ids.length === 0) {
    return { ok: false, error: "Pilih minimal 1 item untuk bulk action", results: [] };
  }
  const results = await Promise.all(ids.map((objectId) => mutateLiveMetaObject(config, { objectId, action })));
  return {
    ok: results.every((r) => r.ok),
    action,
    total: ids.length,
    succeeded: results.filter((r) => r.ok).length,
    results,
  };
}

// 14. Native Server-Side Meta Ad Rules Library (adrules_library)
export async function listAndCreateMetaNativeRules(
  config,
  { mode = "LIST", adAccountId = "", ruleName = "", minSpendIdr = 75000 } = {}
) {
  const token = String(config?.metaAccessToken || "").trim();
  const version = config?.metaGraphVersion || "v25.0";
  const acct = normalizeAcctId(adAccountId || config?.metaAdAccountId);
  const actMode = String(mode || "LIST").toUpperCase();

  if (!token || !acct) {
    return { ok: false, error: "META_ACCESS_TOKEN atau Ad Account belum terkonfigurasi" };
  }

  if (actMode === "CREATE_STOPLOSS") {
    const threshold = Math.max(20000, Number(minSpendIdr || 75000));
    const evaluationSpec = {
      evaluation_type: "SCHEDULE",
      filters: [
        { field: "entity_type", value: "ADSET", operator: "EQUAL" },
        { field: "time_preset", value: "TODAY", operator: "EQUAL" },
        { field: "spent", value: threshold, operator: "GREATER_THAN" },
        { field: "website_purchases", value: 1, operator: "LESS_THAN" },
      ],
    };
    const executionSpec = { execution_type: "PAUSE" };
    const scheduleSpec = { schedule_type: "SEMI_HOURLY" };

    const { ok, status, body } = await graphFetch(
      `https://graph.facebook.com/${version}/${encodeURIComponent(acct)}/adrules_library`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: ruleName || `Cloud Stop-Loss Spend>${threshold} 0-Conv`,
          evaluation_spec: JSON.stringify(evaluationSpec),
          execution_spec: JSON.stringify(executionSpec),
          schedule_spec: JSON.stringify(scheduleSpec),
          access_token: token,
        }),
      }
    );
    return { ok, status, mode: actMode, adAccountId: acct, result: body };
  }

  const { ok, status, body } = await graphFetch(
    `https://graph.facebook.com/${version}/${encodeURIComponent(acct)}/adrules_library?fields=id,name,status,evaluation_spec,execution_spec,created_time&limit=25&access_token=${encodeURIComponent(token)}`
  );
  return {
    ok,
    status,
    mode: "LIST",
    adAccountId: acct,
    count: (body.data || []).length,
    rules: body.data || [],
    error: ok ? null : body.error?.message || null,
  };
}

// 15. RFC-4180 Bulk CSV Exporter for Google Ads Editor & TikTok Ads Manager
function csvEscape(v = "") {
  const s = String(v ?? "");
  return `"${s.replace(/"/g, '""')}"`;
}

export function exportBulkCsv({
  platform = "google_ads_editor",
  brandDomain = "muse.deepocean.studio",
  campaignName = "",
  dailyBudgetIdr = 150000,
  destinationUrl = "",
} = {}) {
  const pack = generateMultiChannelAdPack({ brandDomain, campaignName, destinationUrl });
  const targetUrl = destinationUrl || pack.googlePmaxAssetGroup.finalUrl;
  const camp = campaignName || pack.googlePmaxAssetGroup.assetGroupName;
  const budget = Math.max(20000, Number(dailyBudgetIdr || 150000));

  if (platform === "tiktok_ads") {
    const header = [
      "Campaign Name",
      "Campaign Objective",
      "Ad Group Name",
      "Placement Type",
      "Location",
      "Budget",
      "Ad Name",
      "Text",
      "Call to Action",
      "Landing Page URL",
    ];
    const rows = pack.tiktokSparkPack.ugcScripts.map((u, idx) =>
      [
        camp,
        "Website Conversions",
        `${camp} - ID Broad`,
        "TikTok",
        "Indonesia",
        budget,
        `Spark UGC ${idx + 1}`,
        `${u.hook_0_3s} ${u.cta_11_15s}`,
        pack.brandDomain.includes("daftarmitra") ? "Sign Up" : "Shop Now",
        targetUrl,
      ]
        .map(csvEscape)
        .join(",")
    );
    return {
      filename: `${pack.brandDomain.replace(/\W+/g, "-")}-tiktok-bulk-ads.csv`,
      mimeType: "text/csv; charset=utf-8",
      csv: [header.map(csvEscape).join(","), ...rows].join("\r\n"),
    };
  }

  const header = [
    "Campaign",
    "Campaign Type",
    "Budget",
    "Bid Strategy Type",
    "Ad Group",
    "Headline 1",
    "Headline 2",
    "Headline 3",
    "Description 1",
    "Description 2",
    "Final URL",
  ];
  const sh = pack.googlePmaxAssetGroup.shortHeadlines;
  const d = pack.googlePmaxAssetGroup.descriptions;
  const rows = [
    [camp, "Performance Max", budget, "Maximize conversions", "Asset Group 1", sh[0], sh[1], sh[2], d[0], d[1], targetUrl],
    [camp, "Search", budget, "Maximize conversions", "High Intent Exact", sh[3], sh[4], sh[5], d[2], d[3], targetUrl],
  ].map((r) => r.map(csvEscape).join(","));

  return {
    filename: `${pack.brandDomain.replace(/\W+/g, "-")}-google-ads-editor.csv`,
    mimeType: "text/csv; charset=utf-8",
    csv: [header.map(csvEscape).join(","), ...rows].join("\r\n"),
  };
}

