export const EIGHT_ROTATING_PILLARS = [
  {
    index: 0,
    pillar: "SEO High-Intent Pillar & Problem-Solution Breakdown",
    angle: "Menjawab keyword pencarian volume tinggi dengan solusi terukur & studi kasus nyata",
    archetype: "WEB_SAAS_FRONTEND",
  },
  {
    index: 1,
    pillar: "Social Proof & Before/After ROI Carousel",
    angle: "Perbandingan metrik sebelum vs sesudah optimasi (2-slide swipe 3x reach)",
    archetype: "INFRA_DATABASE",
  },
  {
    index: 2,
    pillar: "Contrarian Industry Myth Postmortem",
    angle: "Membongkar kesalahan umum biaya iklan boncos + arsitektur perbaikannya",
    archetype: "CYBER_SECURITY",
  },
  {
    index: 3,
    pillar: "Open-Source / Cloud Automation Cost Arbitrage",
    angle: "Menghemat biaya operasional bulanan lewat workflow cloud otomatis",
    archetype: "CLI_TERMINAL",
  },
  {
    index: 4,
    pillar: "Zero-Friction Product Demo & Fast Action Hook",
    angle: "10-detik visual demo langsung ke inti masalah tanpa basa-basi",
    archetype: "MEDIA_CREATIVE",
  },
  {
    index: 5,
    pillar: "AI Workflow & Multi-Channel Growth System",
    angle: "Sinkronisasi konten organik ke retargeting iklan secara otomatis",
    archetype: "AI_AGENT_NEURAL",
  },
  {
    index: 6,
    pillar: "Save-Worthy Tactical Checklist & Cheat Sheet",
    angle: "Slide referensi bernilai simpan tinggi ([SIMPAN UNTUK SPRINT TIM])",
    archetype: "WEB_SAAS_FRONTEND",
  },
  {
    index: 7,
    pillar: "FAQ Objection Crusher & Conversion Anchor",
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
  const selected = selectPillarForSlot(new Date(), slotIndex);
  const keyword = options.keyword || config.primaryKeywords[slotIndex % config.primaryKeywords.length];

  const brief = {
    slotName,
    slotIndex,
    keyword,
    targetDomain: config.targetDomain,
    ...selected,
    distributionRules: {
      outboundLinkInCaption: false,
      firstCommentDelaySec: 15,
      slide1RightEdgeBridge: "[GESER CARA PAKAI ->]",
      slide2BottomBadge: "[SIMPAN UNTUK SPRINT TIM]",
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
