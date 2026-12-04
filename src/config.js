export const DEFAULT_BRAND_PORTFOLIO = [
  {
    slug: "muse-deepocean",
    name: "DeepOcean Muse",
    url: "https://muse.deepocean.studio",
    domain: "muse.deepocean.studio",
    niche: "Marketplace AI Tools, Muse Token, Canva, Streaming & VPN Instan (<15s) via QRIS & Crypto + Reseller API",
    preferredArchetypes: ["AI_AGENT_NEURAL", "CLI_TERMINAL", "MEDIA_CREATIVE", "WEB_SAAS_FRONTEND"],
    keywords: [
      "beli akun chatgpt plus qris",
      "langganan claude pro murah indonesia",
      "akun canva pro youtube premium siap pakai",
      "reseller produk digital otomatis api",
      "top up ai tools murah instan",
    ],
  },
  {
    slug: "daftarmitra-id",
    name: "DaftarMitra ID",
    url: "https://daftarmitra.co",
    domain: "daftarmitra.co",
    niche: "Portal Pra-Registrasi Kemitraan Driver Online Indonesia (Gojek, Grab, Maxim, Shopee Driver)",
    preferredArchetypes: ["WEB_SAAS_FRONTEND", "INFRA_DATABASE", "MEDIA_CREATIVE"],
    keywords: [
      "daftar mitra driver gojek online",
      "cara daftar grab driver terbaru",
      "pendaftaran maxim driver cepat",
      "daftar kurir shopee food motor",
      "syarat daftar ojol gojek grab maxim",
    ],
  },
];

export function loadConfig(env = process.env) {
  const customDomains = env.TARGET_DOMAINS
    ? String(env.TARGET_DOMAINS)
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean)
    : [];

  const brands =
    customDomains.length > 0
      ? customDomains.map((d, i) => {
          const url = d.startsWith("http") ? d : `https://${d}`;
          const host = new URL(url).hostname;
          const match = DEFAULT_BRAND_PORTFOLIO.find((b) => b.domain === host);
          if (match) return match;
          return {
            slug: host.replace(/[^a-z0-9]+/gi, "-").toLowerCase(),
            name: host,
            url,
            domain: host,
            niche: "Digital Brand",
            preferredArchetypes: ["WEB_SAAS_FRONTEND", "AI_AGENT_NEURAL"],
            keywords: [host],
          };
        })
      : DEFAULT_BRAND_PORTFOLIO;

  const allKeywords = env.PRIMARY_KEYWORDS
    ? String(env.PRIMARY_KEYWORDS)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : brands.flatMap((b) => b.keywords);

  return {
    port: Number(env.PORT || 8080),
    cronTimezone: env.CRON_TIMEZONE || "Asia/Jakarta",
    autopilotEnabled: String(env.AUTOPILOT_ENABLED ?? "true").toLowerCase() !== "false",
    brands,
    targetDomain: env.TARGET_DOMAIN || brands[0].url,
    selfPublicUrl: (env.SELF_PUBLIC_URL || "https://seo-ads-autopilot-production.up.railway.app").replace(/\/+$/, ""),
    primaryKeywords: allKeywords,

    databaseUrl: env.DATABASE_URL || "",

    n8nInternalUrl: (env.N8N_INTERNAL_URL || "https://n8n-production-396e3a4e.up.railway.app").replace(/\/+$/, ""),
    n8nPublicUrl: (env.N8N_PUBLIC_URL || "https://n8n-production-396e3a4e.up.railway.app").replace(/\/+$/, ""),
    n8nApiKey: env.N8N_API_KEY || "",

    openserpUrl: (env.OPENSERP_URL || "https://openserp-production-c0dc0390.up.railway.app").replace(/\/+$/, ""),
    openserpPublicUrl: (env.OPENSERP_PUBLIC_URL || "https://openserp-production-c0dc0390.up.railway.app").replace(/\/+$/, ""),

    searxngUrl: (env.SEARXNG_URL || "http://searxng.railway.internal:8080").replace(/\/+$/, ""),

    browserlessUrl: (env.BROWSERLESS_URL || "http://browserless.railway.internal:3001").replace(/\/+$/, ""),
    browserlessToken: env.BROWSERLESS_TOKEN || "",

    crawl4aiUrl: (env.CRAWL4AI_URL || "http://crawl4ai.railway.internal:11235").replace(/\/+$/, ""),
    crawl4aiToken: env.CRAWL4AI_API_TOKEN || "",

    umamiUrl: (env.UMAMI_URL || "").replace(/\/+$/, ""),
    umamiPublicUrl: (env.UMAMI_PUBLIC_URL || "").replace(/\/+$/, ""),

    redisUrl: env.REDIS_URL || "",

    minioEndpoint: (env.MINIO_ENDPOINT || "").replace(/\/+$/, ""),
    minioPublicUrl: (env.MINIO_PUBLIC_URL || "").replace(/\/+$/, ""),
    minioConsoleUrl: (env.MINIO_CONSOLE_URL || "").replace(/\/+$/, ""),
    minioAccessKey: env.MINIO_ACCESS_KEY || "",
    minioSecretKey: env.MINIO_SECRET_KEY || "",

    shlinkUrl: (env.SHLINK_URL || "").replace(/\/+$/, ""),
    shlinkPublicUrl: (env.SHLINK_PUBLIC_URL || "").replace(/\/+$/, ""),
    shlinkApiKey: env.SHLINK_API_KEY || "",

    uptimeKumaUrl: (env.UPTIME_KUMA_URL || "").replace(/\/+$/, ""),

    serpbearUrl: (env.SERPBEAR_URL || "https://towfiqiserpbear-production-7a22162d.up.railway.app").replace(/\/+$/, ""),
    serpbearPublicUrl: (env.SERPBEAR_PUBLIC_URL || "https://towfiqiserpbear-production-7a22162d.up.railway.app").replace(/\/+$/, ""),
    serpbearApiKey: env.SERPBEAR_API_KEY || "",

    adclawUrl: (env.ADCLAW_URL || "https://adclaw-production-029cf508.up.railway.app").replace(/\/+$/, ""),
    adclawPublicUrl: (env.ADCLAW_PUBLIC_URL || "https://adclaw-production-029cf508.up.railway.app").replace(/\/+$/, ""),

    oneProviderApiUrl: (env.ONEPROVIDER_API_URL || "https://api.oneprovider.dev/v1").replace(/\/+$/, ""),
    oneProviderApiKey: env.ONEPROVIDER_API_KEY || "",
    claudeModel: "claude-opus-4-6",

    metaGraphVersion: env.META_GRAPH_API_VERSION || "v25.0",
    metaPageId: env.META_PAGE_ID || "",
    metaPageAccessToken: env.META_PAGE_ACCESS_TOKEN || "",
    metaIgUserId: env.META_IG_USER_ID || "",
    metaAdAccountId: env.META_AD_ACCOUNT_ID || "",
    metaPixelId: env.META_PIXEL_ID || "",
    metaAccessToken: env.META_ACCESS_TOKEN || "",
    metaPagesCatalog: [],
    metaAdAccountsCatalog: [],
    metaAppId: env.META_APP_ID || "",
    metaAppSecret: env.META_APP_SECRET || "",

    autopilotApiToken: env.AUTOPILOT_API_TOKEN || "",
  };
}
