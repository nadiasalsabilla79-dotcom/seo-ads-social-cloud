export function loadConfig(env = process.env) {
  const keywords = String(
    env.PRIMARY_KEYWORDS ||
      "digital marketing indonesia,automation sosial media,optimasi seo website"
  )
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    port: Number(env.PORT || 8080),
    cronTimezone: env.CRON_TIMEZONE || "Asia/Jakarta",
    autopilotEnabled: String(env.AUTOPILOT_ENABLED ?? "true").toLowerCase() !== "false",
    targetDomain: env.TARGET_DOMAIN || "https://n8n-production-396e3a4e.up.railway.app",
    primaryKeywords: keywords,

    databaseUrl: env.DATABASE_URL || "",

    n8nInternalUrl: (env.N8N_INTERNAL_URL || "https://n8n-production-396e3a4e.up.railway.app").replace(/\/+$/, ""),
    n8nPublicUrl: (env.N8N_PUBLIC_URL || "https://n8n-production-396e3a4e.up.railway.app").replace(/\/+$/, ""),
    n8nApiKey: env.N8N_API_KEY || "",

    openserpUrl: (env.OPENSERP_URL || "https://openserp-production-c0dc0390.up.railway.app").replace(/\/+$/, ""),
    openserpPublicUrl: (env.OPENSERP_PUBLIC_URL || "https://openserp-production-c0dc0390.up.railway.app").replace(/\/+$/, ""),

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
    metaAdAccountId: env.META_AD_ACCOUNT_ID || "",
    metaAccessToken: env.META_ACCESS_TOKEN || "",

    autopilotApiToken: env.AUTOPILOT_API_TOKEN || "",
  };
}
