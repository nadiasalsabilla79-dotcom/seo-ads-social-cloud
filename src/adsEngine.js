export function evaluateAdCampaigns(campaigns = [], rules = {}) {
  const minRoas = Number(rules.minRoas ?? 1.2);
  const scaleRoas = Number(rules.scaleRoas ?? 2.8);
  const maxZeroConvSpend = Number(rules.maxZeroConvSpend ?? 15);
  const maxFatigueFrequency = Number(rules.maxFatigueFrequency ?? 3.2);
  const minCtrPct = Number(rules.minCtrPct ?? 0.9);

  const decisions = campaigns.map((c) => {
    const spend = Number(c.spend || 0);
    const impressions = Number(c.impressions || 0);
    const clicks = Number(c.clicks || 0);
    const ctr = Number(c.ctr ?? (impressions > 0 ? (clicks / impressions) * 100 : 0));
    const frequency = Number(c.frequency || 1);
    const conversions = Number(c.conversions ?? 0);
    const revenue = Number(c.revenue ?? spend * Number(c.roas || 0));
    const roas = Number(c.roas ?? (spend > 0 ? revenue / spend : 0));
    const cpa = conversions > 0 ? Number((spend / conversions).toFixed(2)) : null;

    let action = "HOLD_STEADY";
    let budgetDeltaPct = 0;
    let reason = "Metrics within healthy learning/delivery corridor";

    if (spend >= maxZeroConvSpend && conversions === 0 && roas < minRoas) {
      action = "PAUSE_BLEEDING_ADSET";
      budgetDeltaPct = -100;
      reason = `Spend $${spend.toFixed(2)} >= $${maxZeroConvSpend} with 0 conversions & ROAS ${roas.toFixed(2)}x (< ${minRoas}x)`;
    } else if (spend >= maxZeroConvSpend && roas < minRoas) {
      action = "TRIM_BUDGET_MINUS_25PCT";
      budgetDeltaPct = -25;
      reason = `ROAS ${roas.toFixed(2)}x below ${minRoas}x floor; trimming budget 25% & rotating hook`;
    } else if (frequency >= maxFatigueFrequency && ctr < minCtrPct) {
      action = "REFRESH_FATIGUED_CREATIVE";
      budgetDeltaPct = 0;
      reason = `Frequency ${frequency.toFixed(1)} (>= ${maxFatigueFrequency}) + CTR ${ctr.toFixed(2)}% (< ${minCtrPct}%) indicates ad fatigue`;
    } else if (spend >= 20 && roas >= scaleRoas) {
      action = "SCALE_WINNER_PLUS_15PCT";
      budgetDeltaPct = 15;
      reason = `Strong ROAS ${roas.toFixed(2)}x (>= ${scaleRoas}x); scaling +15% safely without resetting Meta learning phase`;
    }

    return {
      adsetId: c.adsetId || c.adset_id || c.id || "unknown",
      name: c.name || c.adset_name || c.campaign_name || "Unnamed AdSet",
      platform: c.platform || "meta_ads_v25",
      spend: Number(spend.toFixed(2)),
      ctr: Number(ctr.toFixed(2)),
      frequency: Number(frequency.toFixed(2)),
      conversions,
      cpa,
      roas: Number(roas.toFixed(2)),
      action,
      budgetDeltaPct,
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
  };

  return { summary, decisions };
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

  const evaluation = evaluateAdCampaigns(campaigns, input.rules || {});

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

  const payload = { source, ...evaluation, n8nDispatch };
  const saved = await store.recordAdsOptimization({
    platform: input.platform || "meta_ads_v25",
    payload,
  });

  return { ok: true, id: saved.id, createdAt: saved.created_at, ...payload };
}
