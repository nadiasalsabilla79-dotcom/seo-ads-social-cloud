import net from "node:net";
import { runLiveSeoCycle } from "./seoEngine.js";
import { runPaidAdsOptimizationCycle } from "./adsEngine.js";
import { runSocialCadenceSlot } from "./socialEngine.js";
import {
  scanAdPolicyCompliance,
  calculateUnitEconomics,
  fetchLiveMetaCampaigns,
  diagnoseAllMetaAdAccounts,
  fetchMetaInsightsBreakdown,
} from "./proAdsEngine.js";

// 0. Zero-Dependency Native TCP Redis RESP Client (IPv4 + IPv6 Railway Private Mesh)
export async function pingRedis(redisUrl = "") {
  const t0 = Date.now();
  if (!redisUrl) {
    return { name: "redis", url: "railway-private-redis:6379", reachable: false, status: 503, latencyMs: 0 };
  }
  try {
    const parsed = new URL(redisUrl);
    const host = parsed.hostname;
    const port = Number(parsed.port || 6379);
    const username = decodeURIComponent(parsed.username || "default");
    const password = decodeURIComponent(parsed.password || "");

    const reply = await new Promise((resolve, reject) => {
      const sock = net.createConnection({ host, port, family: 0 });
      let buf = "";
      const timer = setTimeout(() => {
        sock.destroy();
        reject(new Error("redis_timeout"));
      }, 5000);

      sock.on("connect", () => {
        if (password) {
          sock.write(`*3\r\n$4\r\nAUTH\r\n$${Buffer.byteLength(username)}\r\n${username}\r\n$${Buffer.byteLength(password)}\r\n${password}\r\n`);
        }
        sock.write("*1\r\n$4\r\nPING\r\n");
      });

      sock.on("data", (chunk) => {
        buf += chunk.toString("utf8");
        if (buf.includes("+PONG")) {
          clearTimeout(timer);
          sock.end();
          resolve("PONG");
        } else if (buf.includes("-WRONGPASS") || buf.includes("-NOAUTH")) {
          clearTimeout(timer);
          sock.destroy();
          reject(new Error(buf.trim()));
        }
      });

      sock.on("error", (err) => {
        clearTimeout(timer);
        reject(err);
      });
    });

    return {
      name: "redis",
      url: "railway-private-redis:6379",
      reachable: reply === "PONG",
      status: 200,
      detail: reply,
      latencyMs: Date.now() - t0,
    };
  } catch (err) {
    return {
      name: "redis",
      url: "railway-private-redis:6379",
      reachable: false,
      status: 500,
      error: err.message,
      latencyMs: Date.now() - t0,
    };
  }
}

// 1. Shlink Self-Hosted Shortlink + QR Code Attribution Generator
export async function createShlinkShortUrl(config, longUrl, tags = []) {
  const base = config.shlinkUrl || config.shlinkPublicUrl;
  if (!base || !config.shlinkApiKey || !longUrl) {
    return { shortened: false, shortUrl: longUrl, qrCodeUrl: null };
  }
  try {
    const res = await fetch(`${base}/rest/v3/short-urls`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Api-Key": config.shlinkApiKey,
      },
      body: JSON.stringify({
        longUrl,
        findIfExists: true,
        tags: tags.filter(Boolean),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) {
      const body = await res.json();
      const shortUrl = body.shortUrl || longUrl;
      return {
        shortened: true,
        shortUrl,
        shortCode: body.shortCode || null,
        qrCodeUrl: `${config.selfPublicUrl}/api/qr?url=${encodeURIComponent(shortUrl)}`,
      };
    }
    return { shortened: false, shortUrl: longUrl, status: res.status };
  } catch (err) {
    return { shortened: false, shortUrl: longUrl, note: err.message };
  }
}

// 2. Native Serper.dev JSON Bridge powered by Self-Hosted SearXNG + OpenSERP v2.1 (for SerpBear)
const serpMemoryCache = new Map();

export async function handleSerperBridgeSearch(config, queryParams = {}) {
  const q = String(queryParams.q || "").trim();
  const page = Math.max(1, Number(queryParams.page || 1));
  if (!q) {
    return { searchParameters: { q, page }, organic: [] };
  }

  const cacheKey = `${q.toLowerCase()}|${page}`;
  const cached = serpMemoryCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < 15 * 60 * 1000) {
    return cached.data;
  }

  const organic = [];
  const seen = new Set();

  const [searxRes, openRes] = await Promise.allSettled([
    config.searxngUrl
      ? fetch(
          `${config.searxngUrl}/search?q=${encodeURIComponent(q)}&format=json&language=id-ID&pageno=${page}`,
          { signal: AbortSignal.timeout(9000) }
        )
      : Promise.reject(new Error("no_searxng")),
    page === 1
      ? fetch(`${config.openserpUrl}/duckduckgo/search?text=${encodeURIComponent(q)}&limit=10`, {
          signal: AbortSignal.timeout(10000),
        })
      : Promise.reject(new Error("skip_openserp_page_gt_1")),
  ]);

  if (searxRes.status === "fulfilled" && searxRes.value.ok) {
    const body = await searxRes.value.json().catch(() => ({}));
    for (const r of body.results || []) {
      if (r.url && r.title && !seen.has(r.url)) {
        seen.add(r.url);
        organic.push({
          title: r.title,
          link: r.url,
          snippet: r.content || "",
          position: (page - 1) * 10 + organic.length + 1,
        });
        if (organic.length >= 10) break;
      }
    }
  }

  if (organic.length < 10 && openRes.status === "fulfilled" && openRes.value.ok) {
    const body = await openRes.value.json().catch(() => ({}));
    for (const r of (body.results || []).filter((x) => x.type !== "ad")) {
      if (r.url && r.title && !seen.has(r.url)) {
        seen.add(r.url);
        organic.push({
          title: r.title,
          link: r.url,
          snippet: r.snippet || "",
          position: (page - 1) * 10 + organic.length + 1,
        });
        if (organic.length >= 10) break;
      }
    }
  }

  const result = {
    searchParameters: { q, gl: queryParams.gl || "ID", hl: queryParams.hl || "id", page },
    organic,
  };
  serpMemoryCache.set(cacheKey, { ts: Date.now(), data: result });
  return result;
}

// 3. Umami First-Party Analytics Stats Puller for muse.deepocean.studio & daftarmitra.co
export async function fetchUmamiBrandStats(config) {
  const umamiBase = config.umamiUrl || config.umamiPublicUrl;
  const umamiToken = process.env.UMAMI_API_TOKEN || "";
  const museId = process.env.UMAMI_MUSE_WEBSITE_ID || "";
  const mitraId = process.env.UMAMI_DAFTARMITRA_WEBSITE_ID || "";

  if (!umamiBase || !umamiToken || (!museId && !mitraId)) {
    return {
      configured: Boolean(museId || mitraId),
      websites: {
        "muse.deepocean.studio": { websiteId: museId || null },
        "daftarmitra.co": { websiteId: mitraId || null },
      },
    };
  }

  const endAt = Date.now();
  const startAt = endAt - 7 * 86400 * 1000;
  const out = {};

  for (const [domain, wid] of [
    ["muse.deepocean.studio", museId],
    ["daftarmitra.co", mitraId],
  ]) {
    if (!wid) continue;
    try {
      const r = await fetch(`${umamiBase}/api/websites/${wid}/stats?startAt=${startAt}&endAt=${endAt}`, {
        headers: { Authorization: `Bearer ${umamiToken}` },
        signal: AbortSignal.timeout(6000),
      });
      out[domain] = r.ok ? { websiteId: wid, stats7d: await r.json() } : { websiteId: wid, status: r.status };
    } catch (err) {
      out[domain] = { websiteId: wid, error: err.message };
    }
  }

  return { configured: true, websites: out };
}

// 4. JSON-RPC 2.0 Streamable HTTP MCP Server for AdClaw & External AI Agents (/mcp)
const MCP_TOOLS = [
  {
    name: "audit_brand_seo",
    description: "Run Technical SEO, 12 AI Crawler GEO, Browserless SPA DOM Parity, Crawl4AI Competitor #1 Teardown, and Dual-SERP rank check for muse.deepocean.studio or daftarmitra.co.",
    inputSchema: {
      type: "object",
      properties: {
        targetUrl: { type: "string" },
        keyword: { type: "string" },
      },
    },
  },
  {
    name: "evaluate_paid_ads_roas",
    description: "Evaluate Meta/Google/TikTok ad sets with 24h scaling cooldown, 3-stage video funnel diagnostics, and Andromeda creative diversity rules.",
    inputSchema: {
      type: "object",
      properties: {
        campaigns: { type: "array", items: { type: "object" } },
      },
    },
  },
  {
    name: "dispatch_social_brief",
    description: "Generate and dispatch an 8-pillar zero-link-penalty 2-Slide GPT-Image-2 + Kling 3.0 social brief with Shlink shortlink & QR attribution to n8n.",
    inputSchema: {
      type: "object",
      properties: {
        slotIndex: { type: "number" },
        keyword: { type: "string" },
      },
    },
  },
  {
    name: "create_shortlink_and_qr",
    description: "Create a tracked Shlink short URL and 400px QR code for muse.deepocean.studio or daftarmitra.co campaigns.",
    inputSchema: {
      type: "object",
      properties: {
        longUrl: { type: "string" },
        tags: { type: "array", items: { type: "string" } },
      },
      required: ["longUrl"],
    },
  },
  {
    name: "scan_ad_policy_and_economics",
    description: "Run pre-flight Meta/TikTok Ad Policy compliance audit + Break-Even ROAS, Target CPA, and MER simulation.",
    inputSchema: {
      type: "object",
      properties: {
        headline: { type: "string" },
        primaryText: { type: "string" },
        aovIdr: { type: "number" },
        cogsIdr: { type: "number" },
        dailyBudgetIdr: { type: "number" },
      },
    },
  },
  {
    name: "fetch_live_meta_campaigns",
    description: "Fetch real-time Meta Ads Manager v25.0 campaigns and lifetime insights (spend, clicks, CTR, ROAS).",
    inputSchema: {
      type: "object",
      properties: {
        adAccountId: { type: "string" },
      },
    },
  },
  {
    name: "diagnose_meta_ad_accounts",
    description: "Inspect billing health, account_status, disable_reason, amount_spent vs spend_cap, and Pixel health across all connected Meta Ad Accounts.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "fetch_meta_insights_breakdown",
    description: "Fetch granular Meta Ads performance breakdowns by placement, age_gender, hourly, or region.",
    inputSchema: {
      type: "object",
      properties: {
        adAccountId: { type: "string" },
        dimension: { type: "string" },
        datePreset: { type: "string" },
      },
    },
  },
];

export async function handleMcpJsonRpc(config, store, rpcBody = {}) {
  const { jsonrpc = "2.0", id = null, method = "", params = {} } = rpcBody;

  if (method === "initialize") {
    return {
      jsonrpc,
      id,
      result: {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: "seo-ads-social-cloud-mcp", version: "7.0.0" },
      },
    };
  }

  if (method === "notifications/initialized") {
    return null;
  }

  if (method === "tools/list") {
    return { jsonrpc, id, result: { tools: MCP_TOOLS } };
  }

  if (method === "tools/call") {
    const toolName = params?.name;
    const args = params?.arguments || {};
    let data;
    if (toolName === "audit_brand_seo") {
      data = await runLiveSeoCycle(config, store, args);
    } else if (toolName === "evaluate_paid_ads_roas") {
      data = await runPaidAdsOptimizationCycle(config, store, args);
    } else if (toolName === "dispatch_social_brief") {
      data = await runSocialCadenceSlot(config, store, args);
    } else if (toolName === "create_shortlink_and_qr") {
      data = await createShlinkShortUrl(config, args.longUrl, args.tags || []);
    } else if (toolName === "scan_ad_policy_and_economics") {
      data = {
        policy: scanAdPolicyCompliance(args),
        economics: calculateUnitEconomics(args),
      };
    } else if (toolName === "fetch_live_meta_campaigns") {
      data = await fetchLiveMetaCampaigns(config, args.adAccountId || "");
    } else if (toolName === "diagnose_meta_ad_accounts") {
      data = await diagnoseAllMetaAdAccounts(config);
    } else if (toolName === "fetch_meta_insights_breakdown") {
      data = await fetchMetaInsightsBreakdown(config, args);
    } else {
      return { jsonrpc, id, error: { code: -32601, message: `Unknown tool: ${toolName}` } };
    }
    return {
      jsonrpc,
      id,
      result: {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      },
    };
  }

  return { jsonrpc, id, error: { code: -32601, message: `Unsupported MCP method: ${method}` } };
}
