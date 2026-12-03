import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORKFLOWS_ROOT = path.resolve(__dirname, "..", "workflows");

export function listBundledWorkflows() {
  if (!fs.existsSync(WORKFLOWS_ROOT)) return [];
  const folders = fs
    .readdirSync(WORKFLOWS_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  const items = [];
  for (const folder of folders) {
    const dirPath = path.join(WORKFLOWS_ROOT, folder);
    const files = fs
      .readdirSync(dirPath)
      .filter((f) => f.endsWith(".json"))
      .sort();

    for (const file of files) {
      const fullPath = path.join(dirPath, file);
      const data = JSON.parse(fs.readFileSync(fullPath, "utf8"));
      const nodes = Array.isArray(data.nodes) ? data.nodes : [];
      const triggers = nodes
        .map((n) => String(n.type || "").split(".").pop())
        .filter((t) => /trigger|webhook|cron/i.test(t));

      items.push({
        folder,
        file,
        relativePath: `workflows/${folder}/${file}`,
        name: data.name || file,
        nodeCount: nodes.length,
        triggers: [...new Set(triggers)],
        active: Boolean(data.active),
        workflowJson: data,
      });
    }
  }
  return items;
}

export async function bootstrapWorkflowsToN8n(config, customApiKey = "") {
  const apiKey = customApiKey || config.n8nApiKey;
  if (!apiKey) {
    return {
      ok: false,
      error: "missing_n8n_api_key",
      message:
        "Buat API Key di Railway n8n (Settings -> n8n API -> Create an API Key), lalu isi N8N_API_KEY atau kirim lewat body { apiKey } untuk auto-import seluruh 8 workflow.",
    };
  }

  const baseUrl = config.n8nInternalUrl || config.n8nPublicUrl;
  const headers = {
    "X-N8N-API-KEY": apiKey,
    "Content-Type": "application/json",
  };

  // Fetch existing workflows to avoid duplicates
  const existingRes = await fetch(`${baseUrl}/api/v1/workflows?limit=100`, {
    headers,
    signal: AbortSignal.timeout(12000),
  });
  if (!existingRes.ok) {
    const txt = await existingRes.text();
    return {
      ok: false,
      error: `n8n_api_http_${existingRes.status}`,
      message: txt.slice(0, 300),
    };
  }

  const existingBody = await existingRes.json();
  const existingNames = new Set((existingBody.data || []).map((w) => w.name));

  const bundled = listBundledWorkflows();
  const results = [];

  for (const item of bundled) {
    if (existingNames.has(item.name)) {
      results.push({ folder: item.folder, name: item.name, status: "skipped_already_exists" });
      continue;
    }

    const payload = {
      name: item.name,
      nodes: item.workflowJson.nodes,
      connections: item.workflowJson.connections,
      settings: item.workflowJson.settings || { executionOrder: "v1" },
    };

    const createRes = await fetch(`${baseUrl}/api/v1/workflows`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    });

    if (createRes.ok) {
      const created = await createRes.json();
      results.push({
        folder: item.folder,
        name: item.name,
        id: created.id,
        active: false,
        status: "imported_draft",
      });
    } else {
      const errText = await createRes.text();
      results.push({
        folder: item.folder,
        name: item.name,
        status: `error_http_${createRes.status}`,
        detail: errText.slice(0, 200),
      });
    }
  }

  return { ok: true, total: bundled.length, results };
}
