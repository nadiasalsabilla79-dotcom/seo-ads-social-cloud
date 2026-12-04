import pg from "pg";

const { Pool } = pg;

export class CloudStore {
  constructor(databaseUrl = "") {
    this.databaseUrl = databaseUrl;
    this.pool = null;
    this.connected = false;
    this.memory = {
      seo_automation_briefs: [],
      paid_ads_optimization_log: [],
      social_schedule_log: [],
      viral_trends_radar: [],
      viral_content_log: [],
      ad_uploaded_campaigns: [],
      cloud_runtime_settings: {},
    };
  }

  async init() {
    if (!this.databaseUrl) {
      return { mode: "memory", connected: false };
    }
    try {
      this.pool = new Pool({
        connectionString: this.databaseUrl,
        ssl: this.databaseUrl.includes("railway.internal")
          ? { rejectUnauthorized: false }
          : this.databaseUrl.includes("sslmode=disable")
            ? false
            : { rejectUnauthorized: false },
        max: 5,
        connectionTimeoutMillis: 8000,
      });

      await this.pool.query(`
        CREATE TABLE IF NOT EXISTS seo_automation_briefs (
          id SERIAL PRIMARY KEY,
          domain TEXT,
          keyword TEXT,
          seo_score INTEGER,
          brief_payload JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS paid_ads_optimization_log (
          id SERIAL PRIMARY KEY,
          platform TEXT DEFAULT 'meta_ads_v25',
          decision_payload JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS social_schedule_log (
          id SERIAL PRIMARY KEY,
          slot_name TEXT,
          pillar TEXT,
          status TEXT,
          dispatch_payload JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS viral_trends_radar (
          id SERIAL PRIMARY KEY,
          source TEXT,
          directives_payload JSONB NOT NULL,
          status TEXT DEFAULT 'fresh',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS viral_content_log (
          id SERIAL PRIMARY KEY,
          topic_key TEXT UNIQUE,
          winning_hook TEXT,
          archetype TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS ad_uploaded_campaigns (
          id SERIAL PRIMARY KEY,
          brand_domain TEXT NOT NULL,
          campaign_name TEXT NOT NULL,
          channels TEXT NOT NULL,
          daily_budget_idr NUMERIC DEFAULT 0,
          headline TEXT,
          primary_text TEXT,
          cta TEXT,
          destination_url TEXT,
          short_url TEXT,
          media_url TEXT NOT NULL,
          media_mime TEXT,
          status TEXT DEFAULT 'queued_ready',
          meta_payload JSONB,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS cloud_runtime_settings (
          setting_key TEXT PRIMARY KEY,
          setting_value JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      this.connected = true;
      // Ensure dedicated 'shlink' database exists on shared Postgres for Shlink URL Shortener
      try {
        const dbCheck = await this.pool.query(`SELECT 1 FROM pg_database WHERE datname = 'shlink'`);
        if (dbCheck.rowCount === 0) {
          await this.pool.query(`CREATE DATABASE shlink`);
        }
      } catch {
        // Ignore if already created concurrently
      }
      return { mode: "postgres", connected: true };
    } catch (err) {
      this.connected = false;
      return { mode: "memory_fallback", connected: false, error: err.message };
    }
  }

  async recordSeoBrief({ domain, keyword, seoScore, payload }) {
    const entry = {
      id: this.memory.seo_automation_briefs.length + 1,
      domain: domain || "",
      keyword: keyword || "",
      seo_score: Number(seoScore ?? 0),
      brief_payload: payload,
      created_at: new Date().toISOString(),
    };
    this.memory.seo_automation_briefs.unshift(entry);
    this.memory.seo_automation_briefs = this.memory.seo_automation_briefs.slice(0, 50);

    if (this.connected && this.pool) {
      const res = await this.pool.query(
        `INSERT INTO seo_automation_briefs (domain, keyword, seo_score, brief_payload)
         VALUES ($1, $2, $3, $4::jsonb) RETURNING id, created_at`,
        [entry.domain, entry.keyword, entry.seo_score, JSON.stringify(payload)]
      );
      entry.id = res.rows[0].id;
      entry.created_at = res.rows[0].created_at;
    }
    return entry;
  }

  async recordAdsOptimization({ platform = "meta_ads_v25", payload }) {
    const entry = {
      id: this.memory.paid_ads_optimization_log.length + 1,
      platform,
      decision_payload: payload,
      created_at: new Date().toISOString(),
    };
    this.memory.paid_ads_optimization_log.unshift(entry);
    this.memory.paid_ads_optimization_log = this.memory.paid_ads_optimization_log.slice(0, 50);

    if (this.connected && this.pool) {
      const res = await this.pool.query(
        `INSERT INTO paid_ads_optimization_log (platform, decision_payload)
         VALUES ($1, $2::jsonb) RETURNING id, created_at`,
        [platform, JSON.stringify(payload)]
      );
      entry.id = res.rows[0].id;
      entry.created_at = res.rows[0].created_at;
    }
    return entry;
  }

  async recordSocialDispatch({ slotName, pillar, status, payload }) {
    const entry = {
      id: this.memory.social_schedule_log.length + 1,
      slot_name: slotName,
      pillar,
      status,
      dispatch_payload: payload,
      created_at: new Date().toISOString(),
    };
    this.memory.social_schedule_log.unshift(entry);
    this.memory.social_schedule_log = this.memory.social_schedule_log.slice(0, 50);

    if (this.connected && this.pool) {
      const res = await this.pool.query(
        `INSERT INTO social_schedule_log (slot_name, pillar, status, dispatch_payload)
         VALUES ($1, $2, $3, $4::jsonb) RETURNING id, created_at`,
        [slotName, pillar, status, JSON.stringify(payload)]
      );
      entry.id = res.rows[0].id;
      entry.created_at = res.rows[0].created_at;
    }
    return entry;
  }

  async recentSummary() {
    if (this.connected && this.pool) {
      const [seo, ads, soc] = await Promise.all([
        this.pool.query(`SELECT id, domain, keyword, seo_score, brief_payload, created_at FROM seo_automation_briefs ORDER BY id DESC LIMIT 5`),
        this.pool.query(`SELECT id, platform, decision_payload, created_at FROM paid_ads_optimization_log ORDER BY id DESC LIMIT 5`),
        this.pool.query(`SELECT id, slot_name, pillar, status, dispatch_payload, created_at FROM social_schedule_log ORDER BY id DESC LIMIT 5`),
      ]);
      return {
        storageMode: "postgres",
        seoBriefs: seo.rows,
        adsLogs: ads.rows,
        socialLogs: soc.rows,
      };
    }
    return {
      storageMode: "memory",
      seoBriefs: this.memory.seo_automation_briefs.slice(0, 5),
      adsLogs: this.memory.paid_ads_optimization_log.slice(0, 5),
      socialLogs: this.memory.social_schedule_log.slice(0, 5),
    };
  }

  async getRecentlyScaledAdsets(withinHours = 24) {
    const cutoffMs = Date.now() - withinHours * 3600 * 1000;
    let logs = this.memory.paid_ads_optimization_log.filter(
      (r) => new Date(r.created_at).getTime() >= cutoffMs
    );
    if (this.connected && this.pool) {
      const res = await this.pool.query(
        `SELECT decision_payload, created_at FROM paid_ads_optimization_log
         WHERE created_at >= NOW() - ($1 || ' hours')::interval
         ORDER BY id DESC LIMIT 30`,
        [String(withinHours)]
      );
      logs = res.rows;
    }
    const scaled = new Set();
    for (const row of logs) {
      const decs = row.decision_payload?.decisions || [];
      for (const d of decs) {
        if (d.action === "SCALE_WINNER_PLUS_15PCT" && d.adsetId) {
          scaled.add(String(d.adsetId));
        }
      }
    }
    return scaled;
  }

  async getRecentTopicKeys(limit = 25) {
    if (this.connected && this.pool) {
      const res = await this.pool.query(
        `SELECT topic_key, winning_hook, archetype FROM viral_content_log ORDER BY id DESC LIMIT $1`,
        [limit]
      );
      return res.rows;
    }
    return this.memory.viral_content_log.slice(0, limit);
  }

  async recordContentTopic({ topicKey, winningHook, archetype }) {
    const row = { topic_key: topicKey, winning_hook: winningHook, archetype, created_at: new Date().toISOString() };
    this.memory.viral_content_log.unshift(row);
    this.memory.viral_content_log = this.memory.viral_content_log.slice(0, 50);
    if (this.connected && this.pool && topicKey) {
      await this.pool.query(
        `INSERT INTO viral_content_log (topic_key, winning_hook, archetype)
         VALUES ($1, $2, $3) ON CONFLICT (topic_key) DO NOTHING`,
        [topicKey, winningHook || "", archetype || ""]
      );
    }
    return row;
  }

  async recordSelfLearningDirective(directivesPayload) {
    const entry = {
      source: "closed_loop_23wib_synthesizer",
      directives_payload: directivesPayload,
      status: "fresh",
      created_at: new Date().toISOString(),
    };
    this.memory.viral_trends_radar.unshift(entry);
    if (this.connected && this.pool) {
      await this.pool.query(
        `INSERT INTO viral_trends_radar (source, directives_payload, status) VALUES ($1, $2::jsonb, 'fresh')`,
        [entry.source, JSON.stringify(directivesPayload)]
      );
    }
    return entry;
  }

  async recordUploadedAdCampaign(ad) {
    const row = {
      id: this.memory.ad_uploaded_campaigns.length + 1,
      ...ad,
      created_at: new Date().toISOString(),
    };
    this.memory.ad_uploaded_campaigns.unshift(row);
    if (this.connected && this.pool) {
      const res = await this.pool.query(
        `INSERT INTO ad_uploaded_campaigns
         (brand_domain, campaign_name, channels, daily_budget_idr, headline, primary_text, cta, destination_url, short_url, media_url, media_mime, status, meta_payload)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb)
         RETURNING id, created_at`,
        [
          ad.brand_domain,
          ad.campaign_name,
          ad.channels,
          Number(ad.daily_budget_idr || 0),
          ad.headline || "",
          ad.primary_text || "",
          ad.cta || "LEARN_MORE",
          ad.destination_url || "",
          ad.short_url || "",
          ad.media_url,
          ad.media_mime || "image/png",
          ad.status || "queued_ready",
          JSON.stringify(ad.meta_payload || {}),
        ]
      );
      row.id = res.rows[0].id;
      row.created_at = res.rows[0].created_at;
    }
    return row;
  }

  async listUploadedAdCampaigns(limit = 30) {
    if (this.connected && this.pool) {
      const res = await this.pool.query(
        `SELECT * FROM ad_uploaded_campaigns ORDER BY id DESC LIMIT $1`,
        [limit]
      );
      return res.rows;
    }
    return this.memory.ad_uploaded_campaigns.slice(0, limit);
  }

  async saveRuntimeSetting(key, valueObj) {
    this.memory.cloud_runtime_settings[key] = valueObj;
    if (this.connected && this.pool) {
      await this.pool.query(
        `INSERT INTO cloud_runtime_settings (setting_key, setting_value, updated_at)
         VALUES ($1, $2::jsonb, NOW())
         ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = NOW()`,
        [key, JSON.stringify(valueObj)]
      );
    }
    return valueObj;
  }

  async getRuntimeSetting(key) {
    if (this.connected && this.pool) {
      const res = await this.pool.query(
        `SELECT setting_value FROM cloud_runtime_settings WHERE setting_key = $1 LIMIT 1`,
        [key]
      );
      if (res.rows[0]?.setting_value) {
        this.memory.cloud_runtime_settings[key] = res.rows[0].setting_value;
        return res.rows[0].setting_value;
      }
    }
    return this.memory.cloud_runtime_settings[key] || null;
  }

  async pingPostgres() {
    const t0 = Date.now();
    if (!this.connected || !this.pool) {
      return { name: "postgres", url: "railway-private-postgres:5432", reachable: false, status: 503, latencyMs: Date.now() - t0 };
    }
    try {
      await this.pool.query("SELECT 1");
      return { name: "postgres", url: "railway-private-postgres:5432", reachable: true, status: 200, latencyMs: Date.now() - t0 };
    } catch (err) {
      return { name: "postgres", url: "railway-private-postgres:5432", reachable: false, status: 500, error: err.message, latencyMs: Date.now() - t0 };
    }
  }

  async close() {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
      this.connected = false;
    }
  }
}
