export async function verifyMetaConnection(metaCfg = {}) {
  const version = metaCfg.metaGraphVersion || "v25.0";
  const token = String(metaCfg.metaAccessToken || "").trim();
  const pageId = String(metaCfg.metaPageId || "").trim();
  const igUserId = String(metaCfg.metaIgUserId || "").trim();
  const rawAcct = String(metaCfg.metaAdAccountId || "").trim();
  const adAccountId = rawAcct ? (rawAcct.startsWith("act_") ? rawAcct : `act_${rawAcct}`) : "";
  const pixelId = String(metaCfg.metaPixelId || "").trim();

  if (!token) {
    return {
      connected: false,
      status: "missing_credentials",
      graphVersion: version,
      tokenConfigured: false,
      pageId: pageId || null,
      igUserId: igUserId || null,
      adAccountId: adAccountId || null,
      pixelId: pixelId || null,
      message: "META_ACCESS_TOKEN belum diisi. Masukkan Page/System User Token di panel Koneksi Meta.",
    };
  }

  const maskedToken =
    token.length > 12 ? `${token.slice(0, 6)}...${token.slice(-4)}` : "***configured***";

  const checks = {};
  try {
    const meRes = await fetch(
      `https://graph.facebook.com/${version}/me?fields=id,name&access_token=${encodeURIComponent(token)}`,
      { signal: AbortSignal.timeout(10000) }
    );
    const meBody = await meRes.json().catch(() => ({}));
    checks.identity = { ok: meRes.ok, status: meRes.status, id: meBody.id || null, name: meBody.name || null, error: meBody.error?.message || null };

    if (pageId) {
      const pRes = await fetch(
        `https://graph.facebook.com/${version}/${encodeURIComponent(pageId)}?fields=id,name,fan_count&access_token=${encodeURIComponent(token)}`,
        { signal: AbortSignal.timeout(10000) }
      );
      const pBody = await pRes.json().catch(() => ({}));
      checks.page = { ok: pRes.ok, status: pRes.status, id: pBody.id || pageId, name: pBody.name || null, error: pBody.error?.message || null };
    }

    if (adAccountId) {
      const aRes = await fetch(
        `https://graph.facebook.com/${version}/${encodeURIComponent(adAccountId)}?fields=id,name,account_status,currency&access_token=${encodeURIComponent(token)}`,
        { signal: AbortSignal.timeout(10000) }
      );
      const aBody = await aRes.json().catch(() => ({}));
      checks.adAccount = {
        ok: aRes.ok,
        status: aRes.status,
        id: aBody.id || adAccountId,
        name: aBody.name || null,
        currency: aBody.currency || null,
        accountStatus: aBody.account_status ?? null,
        error: aBody.error?.message || null,
      };
    }

    const connected = Boolean(checks.identity?.ok);
    return {
      connected,
      status: connected ? "live_connected_200" : "invalid_or_expired_token",
      graphVersion: version,
      tokenConfigured: true,
      maskedToken,
      pageId: pageId || null,
      igUserId: igUserId || null,
      adAccountId: adAccountId || null,
      pixelId: pixelId || null,
      checks,
    };
  } catch (err) {
    return {
      connected: false,
      status: "network_error",
      graphVersion: version,
      tokenConfigured: true,
      maskedToken,
      error: err.message,
    };
  }
}

export async function publishAdToMetaApis(metaCfg, adPayload) {
  const version = metaCfg.metaGraphVersion || "v25.0";
  const token = String(metaCfg.metaAccessToken || "").trim();
  const pageId = String(metaCfg.metaPageId || "").trim();
  const igUserId = String(metaCfg.metaIgUserId || "").trim();
  const rawAcct = String(metaCfg.metaAdAccountId || "").trim();
  const adAccountId = rawAcct ? (rawAcct.startsWith("act_") ? rawAcct : `act_${rawAcct}`) : "";

  if (!token) {
    return {
      executed: false,
      mode: "queued_waiting_meta_token",
      note: "Kreatif sudah di MinIO S3 & n8n. Hubungkan META_ACCESS_TOKEN di panel atas untuk auto-publish langsung ke FB/IG & Meta Ads Manager.",
    };
  }

  const channels = Array.isArray(adPayload.channels) ? adPayload.channels : [];
  const isVideo = String(adPayload.mediaMime || "").startsWith("video/");
  const results = { executed: true, graphVersion: version };

  // 1. Organic FB Page + IG Business Publishing (Zero Link Penalty + Delayed First Comment)
  if (channels.includes("fb_ig_organic") && pageId) {
    try {
      let postId = null;
      if (isVideo) {
        const vUrl = `https://graph-video.facebook.com/${version}/${encodeURIComponent(pageId)}/videos`;
        const vRes = await fetch(vUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            file_url: adPayload.mediaUrl,
            title: adPayload.headline,
            description: adPayload.cleanPrimaryText,
            published: true,
            access_token: token,
          }),
          signal: AbortSignal.timeout(20000),
        });
        const vBody = await vRes.json().catch(() => ({}));
        postId = vBody.id || null;
        results.facebookPage = { ok: vRes.ok, status: vRes.status, format: "video_reel", postId, error: vBody.error?.message || null };
      } else {
        const pUrl = `https://graph.facebook.com/${version}/${encodeURIComponent(pageId)}/photos`;
        const pRes = await fetch(pUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            url: adPayload.mediaUrl,
            message: adPayload.cleanPrimaryText,
            published: true,
            access_token: token,
          }),
          signal: AbortSignal.timeout(15000),
        });
        const pBody = await pRes.json().catch(() => ({}));
        postId = pBody.post_id || pBody.id || null;
        results.facebookPage = { ok: pRes.ok, status: pRes.status, format: "photo_feed", postId, error: pBody.error?.message || null };
      }

      if (postId && adPayload.firstCommentText) {
        const delayMs = isVideo ? 20000 : 15000;
        setTimeout(() => {
          fetch(`https://graph.facebook.com/${version}/${encodeURIComponent(postId)}/comments`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: adPayload.firstCommentText, access_token: token }),
          }).catch(() => {});
        }, delayMs);
        results.facebookFirstComment = { scheduledInSeconds: delayMs / 1000 };
      }
    } catch (err) {
      results.facebookPage = { ok: false, error: err.message };
    }
  }

  if (channels.includes("fb_ig_organic") && igUserId) {
    try {
      const containerPayload = isVideo
        ? { media_type: "REELS", video_url: adPayload.mediaUrl, caption: adPayload.cleanPrimaryText, access_token: token }
        : { image_url: adPayload.mediaUrl, caption: adPayload.cleanPrimaryText, access_token: token };
      const cRes = await fetch(`https://graph.facebook.com/${version}/${encodeURIComponent(igUserId)}/media`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(containerPayload),
        signal: AbortSignal.timeout(15000),
      });
      const cBody = await cRes.json().catch(() => ({}));
      if (cRes.ok && cBody.id && !isVideo) {
        const pubRes = await fetch(`https://graph.facebook.com/${version}/${encodeURIComponent(igUserId)}/media_publish`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ creation_id: cBody.id, access_token: token }),
          signal: AbortSignal.timeout(15000),
        });
        const pubBody = await pubRes.json().catch(() => ({}));
        results.instagram = { ok: pubRes.ok, mediaId: pubBody.id || null, containerId: cBody.id, error: pubBody.error?.message || null };
      } else {
        results.instagram = { ok: cRes.ok, containerId: cBody.id || null, note: isVideo ? "Reels container queued for async processing" : null, error: cBody.error?.message || null };
      }
    } catch (err) {
      results.instagram = { ok: false, error: err.message };
    }
  }

  // 2. Meta Paid Ads Manager v25.0 (Campaign -> AdSet -> AdCreative -> Ad)
  if (channels.includes("meta_paid_ads") && adAccountId && pageId) {
    const adStatus = adPayload.metaAdStatus === "ACTIVE" ? "ACTIVE" : "PAUSED";
    try {
      const campRes = await fetch(`https://graph.facebook.com/${version}/${encodeURIComponent(adAccountId)}/campaigns`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: adPayload.campaignName,
          objective: "OUTCOME_TRAFFIC",
          status: adStatus,
          special_ad_categories: [],
          access_token: token,
        }),
        signal: AbortSignal.timeout(15000),
      });
      const campBody = await campRes.json().catch(() => ({}));

      if (!campRes.ok || !campBody.id) {
        results.metaAdsManager = { ok: false, step: "create_campaign", status: campRes.status, error: campBody.error?.message || "Campaign creation failed" };
      } else {
        const dailyBudget = Math.max(20000, Number(adPayload.dailyBudgetIdr || 150000));
        const adsetRes = await fetch(`https://graph.facebook.com/${version}/${encodeURIComponent(adAccountId)}/adsets`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: `${adPayload.campaignName} - ID Advantage+`,
            campaign_id: campBody.id,
            daily_budget: dailyBudget,
            billing_event: "IMPRESSIONS",
            optimization_goal: "LINK_CLICKS",
            bid_strategy: "LOWEST_COST_WITHOUT_CAP",
            targeting: { geo_locations: { countries: ["ID"] } },
            status: adStatus,
            access_token: token,
          }),
          signal: AbortSignal.timeout(15000),
        });
        const adsetBody = await adsetRes.json().catch(() => ({}));

        const creativeSpec = {
          page_id: pageId,
          link_data: {
            link: adPayload.shortUrl || adPayload.destinationUrl,
            message: adPayload.cleanPrimaryText,
            name: adPayload.headline,
            ...(isVideo ? {} : { picture: adPayload.mediaUrl }),
            call_to_action: {
              type: adPayload.cta || "LEARN_MORE",
              value: { link: adPayload.shortUrl || adPayload.destinationUrl },
            },
          },
        };

        const crRes = await fetch(`https://graph.facebook.com/${version}/${encodeURIComponent(adAccountId)}/adcreatives`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: `${adPayload.campaignName} Creative`,
            object_story_spec: creativeSpec,
            access_token: token,
          }),
          signal: AbortSignal.timeout(15000),
        });
        const crBody = await crRes.json().catch(() => ({}));

        let adBody = {};
        let adResOk = false;
        if (adsetBody.id && crBody.id) {
          const adRes = await fetch(`https://graph.facebook.com/${version}/${encodeURIComponent(adAccountId)}/ads`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: `${adPayload.campaignName} Ad`,
              adset_id: adsetBody.id,
              creative: { creative_id: crBody.id },
              status: adStatus,
              access_token: token,
            }),
            signal: AbortSignal.timeout(15000),
          });
          adResOk = adRes.ok;
          adBody = await adRes.json().catch(() => ({}));
        }

        results.metaAdsManager = {
          ok: Boolean(campBody.id && adsetBody.id && crBody.id && adResOk),
          launchMode: adStatus,
          campaignId: campBody.id,
          adsetId: adsetBody.id || null,
          creativeId: crBody.id || null,
          adId: adBody.id || null,
          error: adBody.error?.message || crBody.error?.message || adsetBody.error?.message || null,
        };
      }
    } catch (err) {
      results.metaAdsManager = { ok: false, error: err.message };
    }
  }

  return results;
}
