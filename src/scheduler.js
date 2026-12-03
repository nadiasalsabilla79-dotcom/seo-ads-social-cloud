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

    const runMultiBrandSocial = async (slotIndex, slotName) => {
      for (const brand of this.config.brands) {
        const kw = brand.keywords[slotIndex % brand.keywords.length];
        await runSocialCadenceSlot(
          { ...this.config, targetDomain: brand.url, primaryKeywords: brand.keywords },
          this.store,
          { slotIndex, slotName: `${brand.slug}_${slotName}`, keyword: kw }
        );
      }
    };

    const definitions = [
      {
        id: "daily_seo_audit_and_serp_sync",
        label: "Multi-Domain SEO + Browserless SPA Parity + Dual-SERP Sync (muse.deepocean.studio & daftarmitra.co)",
        cron: "30 5 * * *",
        handler: async () => {
          for (const brand of this.config.brands) {
            for (const kw of brand.keywords.slice(0, 2)) {
              await runLiveSeoCycle(this.config, this.store, { targetUrl: brand.url, keyword: kw });
            }
          }
        },
      },
      {
        id: "social_slot_morning",
        label: "Dual-Brand Social Cadence Slot #1 (07:07 WIB)",
        cron: "7 7 * * *",
        handler: () => runMultiBrandSocial(0, "07:07_WIB"),
      },
      {
        id: "social_slot_midday",
        label: "Dual-Brand Social Cadence Slot #2 (12:07 WIB)",
        cron: "7 12 * * *",
        handler: () => runMultiBrandSocial(1, "12:07_WIB"),
      },
      {
        id: "social_slot_evening",
        label: "Dual-Brand Social Cadence Slot #3 (18:07 WIB)",
        cron: "7 18 * * *",
        handler: () => runMultiBrandSocial(2, "18:07_WIB"),
      },
      {
        id: "social_slot_prime",
        label: "Dual-Brand Social Cadence Slot #4 (21:07 WIB)",
        cron: "7 21 * * *",
        handler: () => runMultiBrandSocial(3, "21:07_WIB"),
      },
      {
        id: "paid_ads_roas_guardrail",
        label: "Paid Ads ROAS/CPA & 24h Cooldown Guardrail (08:30, 14:30, 20:30 WIB)",
        cron: "30 8,14,20 * * *",
        handler: () => runPaidAdsOptimizationCycle(this.config, this.store),
      },
      {
        id: "nightly_closed_loop_attribution",
        label: "Nightly Closed-Loop SEO + Ads + Social Attribution Synthesizer (23:00 WIB)",
        cron: "0 23 * * *",
        handler: async () => {
          const summary = await this.store.recentSummary();
          await this.store.recordSelfLearningDirective({
            synthesizedAt: new Date().toISOString(),
            brandsTracked: this.config.brands.map((b) => b.domain),
            latestSeoBriefs: (summary.seoBriefs || []).slice(0, 2).map((s) => ({ domain: s.domain, score: s.seo_score })),
            nextDayDirective: "Sinkronkan keyword pemenang DeepOcean Muse & DaftarMitra ID ke Slide 1 Carousel dan tahan scaling AdSet dalam cooldown 24 jam.",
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
