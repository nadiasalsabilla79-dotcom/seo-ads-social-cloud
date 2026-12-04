import { runLiveSeoCycle } from "./seoEngine.js";
import { runPaidAdsOptimizationCycle } from "./adsEngine.js";
import { runSocialCadenceSlot } from "./socialEngine.js";

// 1. Native Serper.dev JSON Bridge powered by Self-Hosted SearXNG + OpenSERP v2.1 (for SerpBear)
export async function handleSerperBridgeSearch(config, queryParams = {}) {
  const q = String(queryParams.q || "").trim();
  const page = Math.max(1, Number(queryParams.page || 1));
  if (!q) {
    return { searchParameters: { q, page }, organic: [] };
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

  return {
    searchParameters: { q, gl: queryParams.gl || "ID", hl: queryParams.hl || "id", page },
    organic,
  };
}

// 2. Umami First-Party Analytics Stats Puller for muse.deepocean.studio & daftarmitra.co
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

// 3. JSON-RPC 2.0 Streamable HTTP MCP Server for AdClaw & External AI Agents (/mcp)
const MCP_TOOLS = [
  {
    name: "audit_brand_seo",
    description: "Run Technical SEO, 12 AI Crawler GEO, Browserless SPA DOM Parity, Crawl4AI Competitor #1 Teardown, and Dual-SERP rank check for muse.deepocean.studio or daftarmitra.co.",
    inputSchema: {
      type: "object",
      properties: {
        targetUrl: { type: "string", description: "Target URL (e.g. https://muse.deepocean.studio or https://daftarmitra.co)" },
        keyword: { type: "string", description: "Target Indonesian keyword" },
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
    description: "Generate and dispatch an 8-pillar zero-link-penalty 2-Slide GPT-Image-2 + Kling 3.0 social brief with UTM attribution to n8n.",
    inputSchema: {
      type: "object",
      properties: {
        slotIndex: { type: "number" },
        keyword: { type: "string" },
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
        serverInfo: { name: "seo-ads-social-cloud-mcp", version: "4.0.0" },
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
