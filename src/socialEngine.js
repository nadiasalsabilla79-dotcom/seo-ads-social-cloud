import { buildMediaCheatPrompts, sanitizeAndAuditCaption } from "./cheatCodesEngine.js";
import { buildUtmUrl } from "./capiEngine.js";
import { createShlinkShortUrl } from "./meshBridge.js";

export const EIGHT_ROTATING_PILLARS = [
  {
    index: 0,
    pillar: "SEO High-Intent Pillar & Problem-Solution Breakdown",
    headline6Words: "Dominasi Ranking Tanpa Biaya Iklan Mahal",
    angle: "Menjawab keyword pencarian volume tinggi dengan solusi terukur & studi kasus nyata",
    archetype: "WEB_SAAS_FRONTEND",
  },
  {
    index: 1,
    pillar: "Social Proof & Before/After ROI Carousel",
    headline6Words: "Perbandingan Biaya Manual Lawan Sistem Cloud",
    angle: "Perbandingan metrik sebelum vs sesudah optimasi (2-slide swipe 3x reach)",
    archetype: "INFRA_DATABASE",
  },
  {
    index: 2,
    pillar: "Contrarian Industry Myth Postmortem",
    headline6Words: "Alasan Utama Budget Iklan Boncos Terus",
    angle: "Membongkar kesalahan umum biaya iklan boncos + arsitektur perbaikannya",
    archetype: "CYBER_SECURITY",
  },
  {
    index: 3,
    pillar: "Open-Source / Cloud Automation Cost Arbitrage",
    headline6Words: "Pangkas Biaya Langganan SaaS Bulanan Tim",
    angle: "Menghemat biaya operasional bulanan lewat workflow cloud otomatis",
    archetype: "CLI_TERMINAL",
  },
  {
    index: 4,
    pillar: "Zero-Friction Product Demo & Fast Action Hook",
    headline6Words: "Otomasi Konten Dan Iklan Dalam Hitungan Detik",
    angle: "10-detik visual demo langsung ke inti masalah tanpa basa-basi",
    archetype: "MEDIA_CREATIVE",
  },
  {
    index: 5,
    pillar: "AI Workflow & Multi-Channel Growth System",
    headline6Words: "Sinkronisasi Konten Organik Ke Retargeting Otomatis",
    angle: "Sinkronisasi konten organik ke retargeting iklan secara otomatis",
    archetype: "AI_AGENT_NEURAL",
  },
  {
    index: 6,
    pillar: "Save-Worthy Tactical Checklist & Cheat Sheet",
    headline6Words: "Checklist Audit SEO Dan ROAS Harian",
    angle: "Slide referensi bernilai simpan tinggi ([SIMPAN UNTUK SPRINT TIM])",
    archetype: "WEB_SAAS_FRONTEND",
  },
  {
    index: 7,
    pillar: "FAQ Objection Crusher & Conversion Anchor",
    headline6Words: "Solusi Konversi Stabil Tanpa Reset Learning",
    angle: "Menjawab keberatan utama calon pembeli + diskusi di komentar pertama",
    archetype: "AI_AGENT_NEURAL",
  },
];

export function selectPillarForSlot(date = new Date(), slotIndex = 0) {
  const startOfYear = Date.UTC(date.getUTCFullYear(), 0, 0);
  const diff = date.getTime() - startOfYear;
  const dayOfYear = Math.floor(diff / 86400000);
  const idx = ((dayOfYear * 4 + slotIndex) % 8 + 8) % 8;
  return EIGHT_ROTATING_PILLARS[idx];
}

export async function runSocialCadenceSlot(config, store, options = {}) {
  const slotIndex = Number(options.slotIndex ?? 0);
  const slotName = options.slotName || ["07:07_WIB", "12:07_WIB", "18:07_WIB", "21:07_WIB"][slotIndex % 4];
  let selected = selectPillarForSlot(new Date(), slotIndex);
  const keyword = options.keyword || config.primaryKeywords[slotIndex % config.primaryKeywords.length];

  // Law #3 Hard Anti-Duplication Memory (check last 25 viral_content_log entries)
  const recentTopics = store.getRecentTopicKeys ? await store.getRecentTopicKeys(25) : [];
  const usedKeys = new Set(recentTopics.map((r) => r.topic_key));
  const daySlug = new Date().toISOString().slice(0, 10);
  let topicKey = `${daySlug}-p${selected.index}-${keyword.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 28)}`;
  if (usedKeys.has(topicKey)) {
    const nextIdx = (selected.index + 1) % EIGHT_ROTATING_PILLARS.length;
    selected = EIGHT_ROTATING_PILLARS[nextIdx];
    topicKey = `${daySlug}-p${selected.index}-${slotName.toLowerCase()}`;
  }

  const trackedFirstCommentUrl = buildUtmUrl(config.targetDomain, {
    source: "facebook_ig",
    medium: "organic_first_comment",
    campaign: `pillar_${selected.index}`,
    content: `${selected.archetype.toLowerCase()}_${slotName.toLowerCase()}`,
  });

  const shlinkOut = await createShlinkShortUrl(config, trackedFirstCommentUrl, [
    selected.archetype.toLowerCase(),
    slotName.toLowerCase(),
  ]);
  const finalCommentLink = shlinkOut.shortUrl || trackedFirstCommentUrl;

  const mediaPrompts = buildMediaCheatPrompts({
    archetype: selected.archetype,
    headline6Words: selected.headline6Words,
    brandOrTool: "Cloud Autopilot",
    badgeTop: `VERIFIED CLOUD • ${keyword.toUpperCase().slice(0, 22)}`,
    installOrCta: config.targetDomain.replace(/^https?:\/\//, ""),
  });

  const draftCopy = sanitizeAndAuditCaption(
    options.rawCaption ||
      `${selected.headline6Words}. Banyak tim membakar budget pada klik dingin tanpa menyatukan data keyword pencarian dan pemenang konten organik. Fokuskan struktur pada ${selected.angle.toLowerCase()}.`,
    finalCommentLink,
    `Untuk keyword "${keyword}", apakah tim Anda saat ini lebih mengandalkan SEO organik atau Paid Ads?`
  );

  if (store.recordContentTopic) {
    await store.recordContentTopic({
      topicKey,
      winningHook: selected.headline6Words,
      archetype: selected.archetype,
    });
  }

  const brief = {
    topicKey,
    recentHistoryChecked: recentTopics.length,
    slotName,
    slotIndex,
    keyword,
    targetDomain: config.targetDomain,
    trackedFirstCommentUrl,
    shortlinkAttribution: shlinkOut,
    ...selected,
    mediaPrompts,
    copyPackage: draftCopy,
    distributionRules: {
      outboundLinkInCaption: false,
      firstCommentDelaySec: 15,
      slide1RightEdgeBridge: "[GESER CARA PAKAI ->]",
      slide2BottomBadge: "[SIMPAN UNTUK SPRINT TIM]",
      metaGraphCapacityPerDay: 4800,
      llmStandard: "claude-opus-4-6",
    },
  };

  let n8nResult = { dispatched: false };
  try {
    const res = await fetch(`${config.n8nInternalUrl}/webhook/flowscribe-repurpose`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(brief),
      signal: AbortSignal.timeout(8000),
    });
    n8nResult = { dispatched: true, ok: res.ok, status: res.status };
  } catch (err) {
    n8nResult = { dispatched: false, note: err.message };
  }

  const status = n8nResult.ok ? "dispatched_to_n8n" : "queued_brief_ready";
  const payload = { brief, n8nResult };

  const saved = await store.recordSocialDispatch({
    slotName,
    pillar: selected.pillar,
    status,
    payload,
  });

  return { ok: true, id: saved.id, createdAt: saved.created_at, status, ...payload };
}
