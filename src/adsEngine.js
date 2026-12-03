export function evaluateAdCampaigns(campaigns = [], rules = {}, recentlyScaledSet = new Set()) {
  const minRoas = Number(rules.minRoas ?? 1.2);
  const scaleRoas = Number(rules.scaleRoas ?? 2.8);
  const maxZeroConvSpend = Number(rules.maxZeroConvSpend ?? 15);
  const maxFatigueFrequency = Number(rules.maxFatigueFrequency ?? 3.2);
  const minCtrPct = Number(rules.minCtrPct ?? 0.9);
  const minThumbstopPct = Number(rules.minThumbstopPct ?? 28);
  const minHoldRatePct = Number(rules.minHoldRatePct ?? 14);

  const uniqueArchetypes = new Set(campaigns.map((c) => c.archetype || "DEFAULT").filter(Boolean));

  const decisions = campaigns.map((c) => {
    const spend = Number(c.spend || 0);
    const impressions = Number(c.impressions || 0);
    const clicks = Number(c.clicks || 0);
    const ctr = Number(c.ctr ?? (impressions > 0 ? (clicks / impressions) * 100 : 0));
    const frequency = Number(c.frequency || 1);
    const conversions = Number(c.conversions ?? 0);
    const revenue = Number(c.revenue ?? spend * Number(c.roas || 0));
    const roas = Number(roasSafe(c.roas, spend, revenue));
    const cpa = conversions > 0 ? Number((spend / conversions).toFixed(2)) : null;

    // 3-Stage Video/Creative Funnel Metrics (Meta Andromeda + TikTok)
    const video3sViews = Number(c.video3sViews ?? 0);
    const thruPlays = Number(c.thruPlays ?? 0);
    const thumbstopPct =
      c.thumbstopPct !== undefined
        ? Number(c.thumbstopPct)
        : impressions > 0 && video3sViews > 0
          ? (video3sViews / impressions) * 100
          : null;
    const holdRatePct =
      c.holdRatePct !== undefined
        ? Number(c.holdRatePct)
        : impressions > 0 && thruPlays > 0
          ? (thruPlays / impressions) * 100
          : null;

    // Google Ads Impression Share Diagnostics
    const budgetLostIsPct = c.budgetLostIsPct !== undefined ? Number(c.budgetLostIsPct) : null;
    const rankLostIsPct = c.rankLostIsPct !== undefined ? Number(c.rankLostIsPct) : null;

    let action = "HOLD_STEADY";
    let budgetDeltaPct = 0;
    let creativeDiagnosis = "FUNNEL_HEALTHY";
    let reason = "Metrics within healthy learning/delivery corridor";

    // Creative Funnel Diagnosis
    if (thumbstopPct !== null && thumbstopPct < minThumbstopPct) {
      creativeDiagnosis = "REPLACE_0_3S_HOOK_ONLY";
    } else if (thumbstopPct !== null && thumbstopPct >= minThumbstopPct && holdRatePct !== null && holdRatePct < minHoldRatePct) {
      creativeDiagnosis = "FIX_3_6S_BODY_PACING";
    } else if (ctr >= 1.5 && spend >= maxZeroConvSpend && conversions === 0) {
      creativeDiagnosis = "LANDING_PAGE_SPEED_OR_CAPI_MISMATCH";
    }

    const adsetKey = String(c.adsetId || c.adset_id || c.id || "unknown");
    // Budget & Bid Action Decision (with 24h scaling cooldown to prevent >20%/day Meta learning reset)
    if (spend >= maxZeroConvSpend && conversions === 0 && roas < minRoas) {
      action = "PAUSE_BLEEDING_ADSET";
      budgetDeltaPct = -100;
      reason = `Spend $${spend.toFixed(2)} >= $${maxZeroConvSpend} with 0 conversions & ROAS ${roas.toFixed(2)}x (< ${minRoas}x)`;
    } else if (rankLostIsPct !== null && rankLostIsPct > 30 && roas < scaleRoas) {
      action = "FIX_QUALITY_SCORE_AND_AD_RANK";
      budgetDeltaPct = 0;
      reason = `Search Rank Lost IS ${rankLostIsPct}% (>30%) — tingkatkan relevansi landing page & exact keyword di headline, jangan naikkan CPC buta`;
    } else if (spend >= maxZeroConvSpend && roas < minRoas) {
      action = "TRIM_BUDGET_MINUS_25PCT";
      budgetDeltaPct = -25;
      reason = `ROAS ${roas.toFixed(2)}x below ${minRoas}x floor; trimming budget 25% & rotating hook`;
    } else if (frequency >= maxFatigueFrequency && ctr < minCtrPct) {
      action = "REFRESH_FATIGUED_CREATIVE";
      budgetDeltaPct = 0;
      reason = `Frequency ${frequency.toFixed(1)} (>= ${maxFatigueFrequency}) + CTR ${ctr.toFixed(2)}% (< ${minCtrPct}%) indicates ad fatigue`;
    } else if (spend >= 20 && roas >= scaleRoas) {
      if (recentlyScaledSet.has(adsetKey)) {
        action = "HOLD_24H_SCALING_COOLDOWN";
        budgetDeltaPct = 0;
        reason = `ROAS ${roas.toFixed(2)}x strong, but AdSet was already scaled +15% within last 24h — holding to prevent >20% daily jump & Meta learning phase reset`;
      } else {
        action = "SCALE_WINNER_PLUS_15PCT";
        budgetDeltaPct = 15;
        reason =
          budgetLostIsPct && budgetLostIsPct > 20
            ? `Strong ROAS ${roas.toFixed(2)}x + Budget Lost IS ${budgetLostIsPct}% — scaling +15% safely without resetting learning phase`
            : `Strong ROAS ${roas.toFixed(2)}x (>= ${scaleRoas}x); scaling +15% safely without resetting Meta learning phase`;
      }
    }

    return {
      adsetId: c.adsetId || c.adset_id || c.id || "unknown",
      name: c.name || c.adset_name || c.campaign_name || "Unnamed AdSet",
      platform: c.platform || "meta_ads_v25",
      spend: Number(spend.toFixed(2)),
      ctr: Number(ctr.toFixed(2)),
      frequency: Number(frequency.toFixed(2)),
      thumbstopPct: thumbstopPct !== null ? Number(thumbstopPct.toFixed(2)) : null,
      holdRatePct: holdRatePct !== null ? Number(holdRatePct.toFixed(2)) : null,
      conversions,
      cpa,
      roas: Number(roas.toFixed(2)),
      action,
      budgetDeltaPct,
      creativeDiagnosis,
      reason,
    };
  });

  const summary = {
    evaluatedCount: decisions.length,
    scaleCount: decisions.filter((d) => d.action === "SCALE_WINNER_PLUS_15PCT").length,
    pauseCount: decisions.filter((d) => d.action === "PAUSE_BLEEDING_ADSET").length,
    fatigueCount: decisions.filter((d) => d.action === "REFRESH_FATIGUED_CREATIVE").length,
    trimCount: decisions.filter((d) => d.action === "TRIM_BUDGET_MINUS_25PCT").length,
    holdCount: decisions.filter((d) => d.action === "HOLD_STEADY").length,
    andromedaCreativeDiversityWarning:
      campaigns.length >= 3 && uniqueArchetypes.size < 2
        ? "Meta Andromeda Alert: variasikan minimal 3 archetype visual berbeda agar tidak terkena penalti duplikasi lelang kreatif."
        : null,
  };

  return { summary, decisions };
}

function roasSafe(explicitRoas, spend, revenue) {
  if (explicitRoas !== undefined && explicitRoas !== null) return Number(explicitRoas);
  return spend > 0 ? revenue / spend : 0;
}

export async function runPaidAdsOptimizationCycle(config, store, input = {}) {
  let campaigns = Array.isArray(input.campaigns) ? input.campaigns : [];
  let source = campaigns.length > 0 ? "direct_payload" : "meta_marketing_api_v25";

  if (campaigns.length === 0 && config.metaAccessToken && config.metaAdAccountId) {
    const acct = config.metaAdAccountId.startsWith("act_")
      ? config.metaAdAccountId
      : `act_${config.metaAdAccountId}`;
    const url =
      `https://graph.facebook.com/${config.metaGraphVersion}/${acct}/insights` +
      `?level=adset&date_preset=today&fields=campaign_name,adset_id,adset_name,spend,impressions,clicks,ctr,frequency,actions,purchase_roas` +
      `&access_token=${encodeURIComponent(config.metaAccessToken)}`;
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (res.ok) {
        const body = await res.json();
        campaigns = (body.data || []).map((row) => {
          const purchases = (row.actions || []).find((a) =>
            ["purchase", "lead", "offsite_conversion.fb_pixel_purchase"].includes(a.action_type)
          );
          const roasVal = Array.isArray(row.purchase_roas) ? Number(row.purchase_roas[0]?.value || 0) : 0;
          return {
            adsetId: row.adset_id,
            name: `${row.campaign_name || ""} / ${row.adset_name || ""}`.trim(),
            platform: "meta_ads_v25",
            spend: Number(row.spend || 0),
            impressions: Number(row.impressions || 0),
            clicks: Number(row.clicks || 0),
            ctr: Number(row.ctr || 0),
            frequency: Number(row.frequency || 1),
            conversions: Number(purchases?.value || 0),
            roas: roasVal,
          };
        });
      } else {
        source = `meta_api_http_${res.status}`;
      }
    } catch (err) {
      source = `meta_api_error: ${err.message}`;
    }
  }

  const recentlyScaled = store.getRecentlyScaledAdsets ? await store.getRecentlyScaledAdsets(24) : new Set();
  const evaluation = evaluateAdCampaigns(campaigns, input.rules || {}, recentlyScaled);

  // Optional Live Meta Graph v25.0 AdSet Mutation Enforcement (guarded by ADS_LIVE_MUTATIONS=true)
  const liveMutationsEnabled = String(process.env.ADS_LIVE_MUTATIONS || "false").toLowerCase() === "true";
  const maxDailyBudgetCents = Number(process.env.MAX_ADSET_DAILY_BUDGET_CENTS || 50000000);
  const liveMutations = [];
  if (liveMutationsEnabled && config.metaAccessToken) {
    for (const d of evaluation.decisions) {
      if (d.action === "PAUSE_BLEEDING_ADSET" && d.adsetId !== "unknown") {
        try {
          const mRes = await fetch(
            `https://graph.facebook.com/${config.metaGraphVersion}/${d.adsetId}?status=PAUSED&access_token=${encodeURIComponent(config.metaAccessToken)}`,
            { method: "POST", signal: AbortSignal.timeout(10000) }
          );
          liveMutations.push({ adsetId: d.adsetId, mutation: "PAUSED", ok: mRes.ok, status: mRes.status });
        } catch (err) {
          liveMutations.push({ adsetId: d.adsetId, mutation: "PAUSED", ok: false, error: err.message });
        }
      } else if (d.action === "SCALE_WINNER_PLUS_15PCT" && d.adsetId !== "unknown") {
        liveMutations.push({ adsetId: d.adsetId, mutation: "READY_SCALE_15PCT", capCents: maxDailyBudgetCents });
      }
    }
  }

  let n8nDispatch = { dispatched: false };
  try {
    const whRes = await fetch(`${config.n8nInternalUrl}/webhook/ads-guardrail`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source, ...evaluation }),
      signal: AbortSignal.timeout(6000),
    });
    n8nDispatch = { dispatched: true, ok: whRes.ok, status: whRes.status };
  } catch (err) {
    n8nDispatch = { dispatched: false, note: err.message };
  }

  const payload = { source, ...evaluation, liveMutations, n8nDispatch };
  const saved = await store.recordAdsOptimization({
    platform: input.platform || "meta_ads_v25",
    payload,
  });

  return { ok: true, id: saved.id, createdAt: saved.created_at, ...payload };
}
