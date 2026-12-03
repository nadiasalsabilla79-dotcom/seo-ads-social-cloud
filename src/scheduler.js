import { Cron } from "croner";
import { runLiveSeoCycle } from "./seoEngine.js";
import { runPaidAdsOptimizationCycle } from "./adsEngine.js";
import { runSocialCadenceSlot } from "./socialEngine.js";

export class CloudAutopilotScheduler {
  constructor(config, store) {
    this.config = config;
    this.store = store;
    this.jobs = [];
    this.lastRuns = {};
  }

  start() {
    if (!this.config.autopilotEnabled) {
      return [];
    }
    const tz = this.config.cronTimezone || "Asia/Jakarta";

    const definitions = [
      {
        id: "daily_seo_audit_and_serp_sync",
        label: "Daily Technical SEO Audit + OpenSERP Keyword Rank Sync",
        cron: "30 5 * * *",
        handler: async () => {
          for (const kw of this.config.primaryKeywords.slice(0, 3)) {
            await runLiveSeoCycle(this.config, this.store, { keyword: kw });
          }
        },
      },
      {
        id: "social_slot_morning",
        label: "Social Media Cadence Slot #1 (07:07 WIB)",
        cron: "7 7 * * *",
        handler: () => runSocialCadenceSlot(this.config, this.store, { slotIndex: 0, slotName: "07:07_WIB" }),
      },
      {
        id: "social_slot_midday",
        label: "Social Media Cadence Slot #2 (12:07 WIB)",
        cron: "7 12 * * *",
        handler: () => runSocialCadenceSlot(this.config, this.store, { slotIndex: 1, slotName: "12:07_WIB" }),
      },
      {
        id: "social_slot_evening",
        label: "Social Media Cadence Slot #3 (18:07 WIB)",
        cron: "7 18 * * *",
        handler: () => runSocialCadenceSlot(this.config, this.store, { slotIndex: 2, slotName: "18:07_WIB" }),
      },
      {
        id: "social_slot_prime",
        label: "Social Media Cadence Slot #4 (21:07 WIB)",
        cron: "7 21 * * *",
        handler: () => runSocialCadenceSlot(this.config, this.store, { slotIndex: 3, slotName: "21:07_WIB" }),
      },
      {
        id: "paid_ads_roas_guardrail",
        label: "Paid Ads ROAS/CPA & Fatigue Guardrail (08:30, 14:30, 20:30 WIB)",
        cron: "30 8,14,20 * * *",
        handler: () => runPaidAdsOptimizationCycle(this.config, this.store),
      },
      {
        id: "nightly_closed_loop_attribution",
        label: "Nightly Closed-Loop SEO + Ads + Social Attribution Synthesizer (23:00 WIB)",
        cron: "0 23 * * *",
        handler: async () => {
          const summary = await this.store.recentSummary();
          const topSeo = summary.seoBriefs?.[0] || null;
          const topAds = summary.adsLogs?.[0] || null;
          await this.store.recordSelfLearningDirective({
            synthesizedAt: new Date().toISOString(),
            latestSeoScore: topSeo?.seo_score ?? null,
            latestKeyword: topSeo?.keyword ?? this.config.primaryKeywords[0],
            latestAdsSummary: topAds?.decision_payload?.summary ?? null,
            nextDayDirective: "Prioritaskan keyword high-intent organik ke hook Slide 1 & tahan scaling AdSet dalam cooldown 24 jam.",
          });
        },
      },
    ];

    for (const def of definitions) {
      const job = new Cron(def.cron, { timezone: tz, name: def.id }, async () => {
        try {
          await def.handler();
          this.lastRuns[def.id] = { status: "ok", ranAt: new Date().toISOString() };
        } catch (err) {
          this.lastRuns[def.id] = { status: "error", error: err.message, ranAt: new Date().toISOString() };
        }
      });
      this.jobs.push({ ...def, timezone: tz, instance: job });
    }

    return this.status();
  }

  status() {
    return this.jobs.map((j) => ({
      id: j.id,
      label: j.label,
      cron: j.cron,
      timezone: j.timezone,
      nextRunAt: j.instance.nextRun()?.toISOString() || null,
      lastRun: this.lastRuns[j.id] || null,
    }));
  }

  stop() {
    for (const j of this.jobs) {
      j.instance.stop();
    }
    this.jobs = [];
  }
}
