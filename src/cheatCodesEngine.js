// 100% Repo Algorithm Cheat Codes Module (v2.0.0)
// Combines: viral-sosmed-n8n (7 skills) + whywontai (GEO/AEO/17 AI crawlers) + semrush (SERP & Tech SEO) + google-ads-diagnostics + Meta Andromeda 2026

export const AI_SEARCH_CRAWLERS = [
  "OAI-SearchBot",
  "GPTBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-Web",
  "PerplexityBot",
  "Google-Extended",
  "Googlebot",
  "Bingbot",
  "CCBot",
  "Applebot-Extended",
  "Bytespider",
];

export const ANTI_SLOP_BANNED_PHRASES = [
  "in today's fast-paced world",
  "ai is changing everything",
  "game-changer",
  "game changer",
  "revolutionary",
  "revolusioner",
  "delve",
  "unlock the power",
  "holistic",
  "pivotal",
  "di era digital saat ini",
  "5 tips",
];

export const VISUAL_ARCHETYPES_6 = {
  CLI_TERMINAL: {
    backdrop: "Matte obsidian carbon-fiber #080B10",
    centerpiece: "Floating 3D Dark Carbon-Fiber Terminal & Holographic Matrix HUD with glowing cyan/emerald monospace syntax and <5ms latency badge",
    flow: "Command Input -> In-Memory Native Engine -> Instant Output (<5ms)",
  },
  AI_AGENT_NEURAL: {
    backdrop: "Deep space obsidian #070A12 with volumetric cyan rim light",
    centerpiece: "3D Translucent Crystalline Quantum Neural Core & illuminated synaptic fiber-optic decision cards (Perceive -> Reason -> Act)",
    flow: "User Goal -> Autonomous Planning Core -> Multi-Tool Execution",
  },
  MEDIA_CREATIVE: {
    backdrop: "Studio dark graphite with sunset violet & golden rim lighting",
    centerpiece: "3D Curved Cinema Filmstrip Studio, acoustic waveform spectrum & optical glass prism refracting prompt into 4K render",
    flow: "Prompt / Audio Input -> Diffusion Prism -> High-Fidelity 4K Render",
  },
  INFRA_DATABASE: {
    backdrop: "Dark isometric server vault #080C14",
    centerpiece: "3D Isometric Modular Server Cluster, translucent storage cubes & pulsing fiber-optic high-IOPS conduits",
    flow: "10,000 req/s -> Edge Router -> Clustered Data Layer -> Sub-ms Persistence",
  },
  CYBER_SECURITY: {
    backdrop: "Stealth matte black tactical HUD",
    centerpiece: "3D Tactical Cyber Telemetry Radar Grid with active target nodes, crimson laser lines & emerald cryptographic shield",
    flow: "Target Surface -> Deep Automated Radar -> Threat Remediated",
  },
  WEB_SAAS_FRONTEND: {
    backdrop: "Clean dark graphite #0D1117",
    centerpiece: "Apple-Bento Frosted Glass Grid & layered floating UI component slices with crisp micro-interactions",
    flow: "Raw Strategy -> Automated Funnel -> High-Conversion Experience",
  },
};

// 1. Check 12 AI & Search Crawlers in robots.txt (WhyWontAI + Semrush Module 8)
export function auditAiCrawlerAccess(robotsTxt = "") {
  if (!robotsTxt || !robotsTxt.trim()) {
    return {
      present: false,
      allowedCrawlers: AI_SEARCH_CRAWLERS,
      blockedCrawlers: [],
      oaiSearchAllowed: true,
      note: "No robots.txt restrictions found; all AI & search crawlers allowed by default",
    };
  }

  const lines = robotsTxt.split(/\r?\n/).map((l) => l.split("#")[0].trim());
  const rulesByAgent = {};
  let currentAgents = [];

  for (const line of lines) {
    if (!line) {
      currentAgents = [];
      continue;
    }
    const uaMatch = line.match(/^User-agent\s*:\s*(.+)$/i);
    if (uaMatch) {
      const ua = uaMatch[1].trim().toLowerCase();
      currentAgents.push(ua);
      if (!rulesByAgent[ua]) rulesByAgent[ua] = [];
      continue;
    }
    const disMatch = line.match(/^Disallow\s*:\s*(.*)$/i);
    if (disMatch && currentAgents.length) {
      for (const a of currentAgents) {
        rulesByAgent[a].push({ type: "disallow", path: disMatch[1].trim() });
      }
    }
    const allowMatch = line.match(/^Allow\s*:\s*(.*)$/i);
    if (allowMatch && currentAgents.length) {
      for (const a of currentAgents) {
        rulesByAgent[a].push({ type: "allow", path: allowMatch[1].trim() });
      }
    }
  }

  const allowedCrawlers = [];
  const blockedCrawlers = [];

  for (const bot of AI_SEARCH_CRAWLERS) {
    const specific = rulesByAgent[bot.toLowerCase()];
    const wildcard = rulesByAgent["*"];
    const rules = specific || wildcard || [];
    const rootBlocked = rules.some((r) => r.type === "disallow" && r.path === "/") &&
      !rules.some((r) => r.type === "allow" && r.path === "/");
    if (rootBlocked) {
      blockedCrawlers.push(bot);
    } else {
      allowedCrawlers.push(bot);
    }
  }

  return {
    present: true,
    allowedCrawlers,
    blockedCrawlers,
    oaiSearchAllowed: !blockedCrawlers.includes("OAI-SearchBot"),
    perplexityAllowed: !blockedCrawlers.includes("PerplexityBot"),
    claudeAllowed: !blockedCrawlers.includes("ClaudeBot"),
  };
}

// 2. Classify Search Intent & Fractured SERP + 4 Gap Hypothesis (Semrush serp-analysis)
export function classifySerpIntentAndGaps(keyword = "", organicResults = [], competitorAds = []) {
  const kw = keyword.toLowerCase();
  let querySignal = "informational";
  if (/\b(beli|harga|jasa|daftar|murah|order|buy|pricing|agency|paket)\b/.test(kw)) {
    querySignal = "transactional";
  } else if (/\b(terbaik|vs|review|perbandingan|top|best|rekomendasi|alternatif)\b/.test(kw)) {
    querySignal = "commercial";
  }

  const formats = organicResults.map((r) => {
    const t = `${r.title || ""} ${r.url || ""}`.toLowerCase();
    if (/\b(\d+|top|terbaik|best|daftar|list)\b/.test(t)) return "listicle_comparison";
    if (/\b(cara|panduan|guide|apa itu|tutorial|langkah)\b/.test(t)) return "guide_article";
    if (/\b(tool|calculator|generator|free|cek|audit)\b/.test(t)) return "interactive_tool";
    return "service_or_landing_page";
  });

  const uniqueFormats = new Set(formats);
  const fracturedIntent = uniqueFormats.size >= 3 || (competitorAds.length > 0 && querySignal === "informational");

  return {
    primaryIntent: querySignal,
    fracturedIntent,
    paidAdPressure: competitorAds.length >= 2 ? "high" : competitorAds.length === 1 ? "moderate" : "low",
    observedFormats: formats,
    winningGapStrategy: fracturedIntent
      ? "Hybrid Landing + Interactive Audit/Comparison Table (satisfies both commercial & informational SERP split)"
      : querySignal === "transactional"
        ? "Conversion Landing Page + Transparent ROI Proof + FAQPage Schema"
        : "Original Benchmark Data + 45-Word Answer-First H2 Block for AI Overview Citation",
  };
}

// 3. GitHub / Trend Viral Velocity Formula (github-viral-radar-hunter)
export function computeViralVelocityScore({ stars = 0, ageDays = 30, daysSincePush = 3, hasLanguage = true, kwMatches = 2 }) {
  const safeAge = Math.max(1, Number(ageDays || 1));
  const velocity = Number(stars || 0) / Math.pow(safeAge, 0.72);
  const youthBonus = safeAge < 90 ? 1.65 : safeAge < 365 ? 1.25 : 1.0;
  const freshBonus = daysSincePush < 7 ? 1.25 : daysSincePush < 21 ? 1.1 : 0.9;
  const langBonus = hasLanguage ? 1.15 : 0.7;
  const viralScore = velocity * youthBonus * freshBonus * langBonus * (1 + Math.min(Number(kwMatches || 0), 6) * 0.14);
  return Number(viralScore.toFixed(2));
}

// 4. Meta Engagement Velocity Score + Organic-to-Paid Unicorn Booster Gate (facebook-insights-feedback-loop)
export function scoreSocialPostVelocity(posts = []) {
  const scored = posts.map((p) => {
    const reactions = Number(p.reactions || 0);
    const comments = Number(p.comments || 0);
    const shares = Number(p.shares || 0);
    const engagementScore = reactions + comments * 4 + shares * 8;
    return { ...p, reactions, comments, shares, engagementScore };
  });

  const sorted = [...scored].sort((a, b) => b.engagementScore - a.engagementScore);
  const median = sorted.length ? sorted[Math.floor(sorted.length / 2)].engagementScore : 0;
  return sorted.map((item) => ({
    ...item,
    unicornSparkCandidate: median > 0 ? item.engagementScore >= median * 2.0 : item.engagementScore >= 40,
  }));
}

const EMOJI_SHORTCODE_MAP = {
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
};

export function decodeEmojiShortcodes(raw = "") {
  let out = String(raw || "");
  for (const [code, glyph] of Object.entries(EMOJI_SHORTCODE_MAP)) {
    out = out.split(code).join(glyph);
  }
  out = out
    .replace(/\*\*([^*\n]+)\*\*/g, "$1")
    .replace(/(^|[\r\n\s])\*([^*\r\n]+)\*(?=$|[\r\n\s.,;!?])/g, "$1$2");
  return out;
}

// 5. Anti-Slop & Zero-Link-Penalty Caption Sanitizer (autonomous-idea-architect + meta-graph-unlimited-publisher)
export function sanitizeAndAuditCaption(rawCaption = "", firstCommentUrl = "", questionPrompt = "") {
  let clean = String(rawCaption || "")
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/[—–]/g, " - ")
    .replace(/\b(tiktok|reels|shorts)\b/gi, "video")
    .replace(/\s{2,}/g, " ")
    .trim();

  const lower = clean.toLowerCase();
  const slopHits = ANTI_SLOP_BANNED_PHRASES.filter((p) => lower.includes(p));

  if (!/komentar pertama/i.test(clean)) {
    clean += "\n\nDetail lengkap & akses resmi ada di komentar pertama.";
  }

  const firstComment = [
    firstCommentUrl ? `Akses resmi: ${firstCommentUrl}` : "",
    questionPrompt || "Menurut pengalaman tim Anda, bagian mana yang paling sering menguras budget iklan tanpa konversi?",
  ]
    .filter(Boolean)
    .join("\n\n");

  return {
    cleanCaption: clean,
    outboundLinksInCaption: 0,
    slopRejected: slopHits.length > 0,
    slopHits,
    firstComment,
    firstCommentDelaySec: 15,
  };
}

// 6. 2-Slide gpt-image-2 1024x1024 Prompt Pair + Kling 3.0 7-Slot Video Prompt Builder
export function buildMediaCheatPrompts({ archetype = "WEB_SAAS_FRONTEND", headline6Words = "Otomasi SEO Dan Iklan Presisi", brandOrTool = "Cloud Autopilot", badgeTop = "CLOUD VERIFIED • 24/7 ROI", installOrCta = "seo-ads-autopilot.up.railway.app" }) {
  const arch = VISUAL_ARCHETYPES_6[archetype] || VISUAL_ARCHETYPES_6.WEB_SAAS_FRONTEND;
  const words = headline6Words.trim().split(/\s+/).slice(0, 6).join(" ");

  const slide1Prompt =
    `1024x1024 studio 3D infographic card. Backdrop: ${arch.backdrop}. ` +
    `Top pill badge: "${badgeTop}". Centerpiece: ${arch.centerpiece}. ` +
    `Bold crisp headline (high contrast >=4.5:1, max 20 words total): "${words}". ` +
    `Right edge features a glowing cyan energy conduit pointing right labeled "[GESER CARA PAKAI ->]". Zero typos.`;

  const slide2Prompt =
    `1024x1024 studio 3D ROI comparison cheat-sheet card, left edge seamlessly continuing glowing cyan conduit from Slide 1. ` +
    `Left dimmed crimson card: "Cara Manual Boncos". Right glowing emerald card: "Dengan ${brandOrTool}". ` +
    `Clean dark terminal card showing "${installOrCta}". Bottom pill badge: "[SIMPAN UNTUK SPRINT TIM]". High contrast >=4.5:1, <=22 words.`;

  const kling7SlotPrompt = [
    `[1. Kinetic 0-3s Hook] Rapid low-angle dolly push-in onto ${arch.centerpiece} igniting with live telemetry pulses.`,
    `[2. Environment Depth] ${arch.backdrop} with layered foreground glass HUD and deep architectural server horizon.`,
    `[3. Camera Motion] 35mm anamorphic orbital tracking arc transitioning to crisp macro rack-focus.`,
    `[4. Lighting] Cold cyan rim light + warm tungsten key + subtle volumetric haze, high-contrast obsidian shadows.`,
    `[5. Material Physics] Brushed anodized aluminum, optical glass refraction, realistic micro-reflections.`,
    `[6. Temporal Beats 0s->5s->10s] 0s bottleneck overload -> 5s automated neural routing -> 10s clean green ROI surge.`,
    `[7. Negative Hygiene] Zero gibberish text overlays, zero watermarks, zero morphing hands, zero cartoon glow.`,
  ].join(" ");

  return {
    archetype,
    slide1Prompt,
    slide2Prompt,
    kling7SlotPrompt,
  };
}
