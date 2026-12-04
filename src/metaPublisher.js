export async function discoverMetaAssetsFromToken(rawToken = "", version = "v25.0") {
  const token = String(rawToken || "").trim();
  if (!token) {
    return {
      ok: false,
      status: 400,
      error: "missing_meta_access_token",
      pages: [],
      adAccounts: [],
      autoSelected: {},
    };
  }

  const base = `https://graph.facebook.com/${version}`;
  const enc = encodeURIComponent(token);

  try {
    const [meRes, accRes, adRes] = await Promise.all([
      fetch(`${base}/me?fields=id,name&access_token=${enc}`, { signal: AbortSignal.timeout(10000) }),
      fetch(
        `${base}/me/accounts?fields=id,name,access_token,instagram_business_account{id,username}&limit=50&access_token=${enc}`,
        { signal: AbortSignal.timeout(12000) }
      ),
      fetch(
        `${base}/me/adaccounts?fields=id,account_id,name,currency,account_status,adspixels{id,name}&limit=50&access_token=${enc}`,
        { signal: AbortSignal.timeout(12000) }
      ),
    ]);

    const [meBody, accBody, adBody] = await Promise.all([
      meRes.json().catch(() => ({})),
      accRes.json().catch(() => ({})),
      adRes.json().catch(() => ({})),
    ]);

    const pages = Array.isArray(accBody?.data)
      ? accBody.data.map((p) => ({
          id: String(p.id || ""),
          name: p.name || String(p.id || ""),
          accessToken: p.access_token || "",
          igUserId: p.instagram_business_account?.id ? String(p.instagram_business_account.id) : "",
          igUsername: p.instagram_business_account?.username || "",
        }))
      : [];

    const adAccounts = Array.isArray(adBody?.data)
      ? adBody.data.map((a) => ({
          id: String(a.id || ""),
          accountId: String(a.account_id || ""),
          name: a.name || String(a.id || ""),
          currency: a.currency || "IDR",
          accountStatus: a.account_status ?? null,
          pixels: Array.isArray(a.adspixels?.data)
            ? a.adspixels.data.map((px) => ({
                id: String(px.id || ""),
                name: px.name || String(px.id || ""),
              }))
            : [],
        }))
      : [];

    const firstPage = pages[0] || null;
    const firstIgPage = pages.find((p) => p.igUserId) || firstPage || null;
    const firstAcct = adAccounts[0] || null;
    const firstAcctWithPixel = adAccounts.find((a) => a.pixels.length > 0) || firstAcct || null;
    const firstPixel = firstAcctWithPixel?.pixels?.[0] || null;

    const autoSelected = {
      pageId: firstPage?.id || "",
      pageName: firstPage?.name || "",
      pageAccessToken: firstPage?.accessToken || "",
      igUserId: firstIgPage?.igUserId || "",
      igUsername: firstIgPage?.igUsername || "",
      adAccountId: firstAcct?.id || "",
      adAccountName: firstAcct?.name || "",
      pixelId: firstPixel?.id || "",
    };

    return {
      ok: Boolean(meRes.ok),
      status: meRes.status,
      graphVersion: version,
      identity: {
        id: meBody.id || null,
        name: meBody.name || null,
      },
      pages,
      adAccounts,
      autoSelected,
      errors: {
        identity: meBody.error?.message || null,
        accounts: accRes.ok ? null : accBody.error?.message || null,
        adAccounts: adRes.ok ? null : adBody.error?.message || null,
      },
    };
  } catch (err) {
    return {
      ok: false,
      status: 500,
      error: err.message,
      pages: [],
      adAccounts: [],
      autoSelected: {},
    };
  }
}

export async function syncMetaTokenToN8n(config, pageOrUserToken = "") {
  const n8nBase = (config?.n8nInternalUrl || "").replace(/\/+$/, "");
  const n8nApiKey = String(config?.n8nApiKey || "").trim();
  const token = String(pageOrUserToken || "").trim();

  if (!n8nBase || !n8nApiKey || !token) {
    return { synced: false, reason: "missing_n8n_url_api_key_or_token" };
  }

  try {
    const headers = {
      "X-N8N-API-KEY": n8nApiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    };

    let targetCredId = null;
    let targetCredName = "Facebook Graph API";
    const listRes = await fetch(`${n8nBase}/api/v1/credentials?limit=50`, {
      headers,
      signal: AbortSignal.timeout(8000),
    }).catch(() => null);

    if (listRes && listRes.ok) {
      const listBody = await listRes.json().catch(() => ({}));
      const items = Array.isArray(listBody?.data) ? listBody.data : [];
      const match =
        items.find((c) => c.type === "facebookGraphApi") ||
        items.find((c) => /facebook/i.test(c.name || ""));
      if (match?.id) {
        targetCredId = match.id;
        targetCredName = match.name || targetCredName;
      }
    }

    if (targetCredId) {
      const patchRes = await fetch(`${n8nBase}/api/v1/credentials/${encodeURIComponent(targetCredId)}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({
          name: targetCredName,
          type: "facebookGraphApi",
          data: { accessToken: token },
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (patchRes.ok) {
        return { synced: true, action: "updated", credentialId: targetCredId };
      }
    }

    const postRes = await fetch(`${n8nBase}/api/v1/credentials`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        name: "Facebook Graph API",
        type: "facebookGraphApi",
        data: { accessToken: token },
      }),
      signal: AbortSignal.timeout(8000),
    });
    const postBody = await postRes.json().catch(() => ({}));
    return {
      synced: Boolean(postRes.ok),
      action: postRes.ok ? "created" : "post_failed",
      status: postRes.status,
      credentialId: postBody.id || targetCredId || null,
      error: postRes.ok ? null : postBody.message || null,
    };
  } catch (err) {
    return { synced: false, error: err.message };
  }
}

export async function verifyMetaConnection(metaCfg = {}) {
  const version = metaCfg.metaGraphVersion || "v25.0";
  const token = String(metaCfg.metaAccessToken || "").trim();
  const pageToken = String(metaCfg.metaPageAccessToken || token).trim();
  const pageId = String(metaCfg.metaPageId || "").trim();
  const igUserId = String(metaCfg.metaIgUserId || "").trim();
  const rawAcct = String(metaCfg.metaAdAccountId || "").trim();
  const adAccountId = rawAcct ? (rawAcct.startsWith("act_") ? rawAcct : `act_${rawAcct}`) : "";
  const pixelId = String(metaCfg.metaPixelId || "").trim();

  if (!token && !pageToken) {
    return {
      connected: false,
      status: "missing_credentials",
      graphVersion: version,
      tokenConfigured: false,
      hasPageToken: false,
      pageId: pageId || null,
      igUserId: igUserId || null,
      adAccountId: adAccountId || null,
      pixelId: pixelId || null,
      oauthConfigured: Boolean(metaCfg.metaAppId && metaCfg.metaAppSecret),
      message: "META_ACCESS_TOKEN belum diisi. Hubungkan lewat /connect-meta atau panel Koneksi Meta.",
    };
  }

  const effectiveToken = token || pageToken;
  const maskedToken =
    effectiveToken.length > 12
      ? `${effectiveToken.slice(0, 6)}...${effectiveToken.slice(-4)}`
      : "***configured***";

  const checks = {};
  try {
    const meRes = await fetch(
      `https://graph.facebook.com/${version}/me?fields=id,name&access_token=${encodeURIComponent(effectiveToken)}`,
      { signal: AbortSignal.timeout(10000) }
    );
    const meBody = await meRes.json().catch(() => ({}));
    checks.identity = {
      ok: meRes.ok,
      status: meRes.status,
      id: meBody.id || null,
      name: meBody.name || null,
      error: meBody.error?.message || null,
    };

    if (pageId) {
      const pRes = await fetch(
        `https://graph.facebook.com/${version}/${encodeURIComponent(pageId)}?fields=id,name,fan_count&access_token=${encodeURIComponent(pageToken)}`,
        { signal: AbortSignal.timeout(10000) }
      );
      const pBody = await pRes.json().catch(() => ({}));
      checks.page = {
        ok: pRes.ok,
        status: pRes.status,
        id: pBody.id || pageId,
        name: pBody.name || null,
        error: pBody.error?.message || null,
      };
    }

    if (adAccountId) {
      const aRes = await fetch(
        `https://graph.facebook.com/${version}/${encodeURIComponent(adAccountId)}?fields=id,name,account_status,currency&access_token=${encodeURIComponent(effectiveToken)}`,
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
      hasPageToken: Boolean(metaCfg.metaPageAccessToken),
      maskedToken,
      pageId: pageId || null,
      igUserId: igUserId || null,
      adAccountId: adAccountId || null,
      pixelId: pixelId || null,
      oauthConfigured: Boolean(metaCfg.metaAppId && metaCfg.metaAppSecret),
      checks,
    };
  } catch (err) {
    return {
      connected: false,
      status: "network_error",
      graphVersion: version,
      tokenConfigured: true,
      hasPageToken: Boolean(metaCfg.metaPageAccessToken),
      maskedToken,
      oauthConfigured: Boolean(metaCfg.metaAppId && metaCfg.metaAppSecret),
      error: err.message,
    };
  }
}

export async function publishAdToMetaApis(metaCfg, adPayload) {
  const version = metaCfg.metaGraphVersion || "v25.0";
  const token = String(metaCfg.metaAccessToken || "").trim();
  const pageToken = String(metaCfg.metaPageAccessToken || token).trim();
  const pageId = String(metaCfg.metaPageId || "").trim();
  const igUserId = String(metaCfg.metaIgUserId || "").trim();
  const rawAcct = String(metaCfg.metaAdAccountId || "").trim();
  const adAccountId = rawAcct ? (rawAcct.startsWith("act_") ? rawAcct : `act_${rawAcct}`) : "";

  if (!token && !pageToken) {
    return {
      executed: false,
      mode: "queued_waiting_meta_token",
      note: "Kreatif sudah di MinIO S3 & n8n. Hubungkan META_ACCESS_TOKEN di /connect-meta untuk auto-publish langsung ke FB/IG & Meta Ads Manager.",
    };
  }

  const adsToken = token || pageToken;
  const channels = Array.isArray(adPayload.channels) ? adPayload.channels : [];
  const isVideo = String(adPayload.mediaMime || "").startsWith("video/");
  const results = { executed: true, graphVersion: version };

  // 1. Organic FB Page + IG Business Publishing (uses metaPageAccessToken when available + 15s/20s Delayed First Comment)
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
            access_token: pageToken,
          }),
          signal: AbortSignal.timeout(20000),
        });
        const vBody = await vRes.json().catch(() => ({}));
        postId = vBody.id || null;
        results.facebookPage = {
          ok: vRes.ok,
          status: vRes.status,
          format: "video_reel",
          postId,
          error: vBody.error?.message || null,
        };
      } else {
        const pUrl = `https://graph.facebook.com/${version}/${encodeURIComponent(pageId)}/photos`;
        const pRes = await fetch(pUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            url: adPayload.mediaUrl,
            message: adPayload.cleanPrimaryText,
            published: true,
            access_token: pageToken,
          }),
          signal: AbortSignal.timeout(15000),
        });
        const pBody = await pRes.json().catch(() => ({}));
        postId = pBody.post_id || pBody.id || null;
        results.facebookPage = {
          ok: pRes.ok,
          status: pRes.status,
          format: "photo_feed",
          postId,
          error: pBody.error?.message || null,
        };
      }

      if (postId && adPayload.firstCommentText) {
        const delayMs = isVideo ? 20000 : 15000;
        setTimeout(() => {
          fetch(`https://graph.facebook.com/${version}/${encodeURIComponent(postId)}/comments`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: adPayload.firstCommentText, access_token: pageToken }),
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
        ? { media_type: "REELS", video_url: adPayload.mediaUrl, caption: adPayload.cleanPrimaryText, access_token: adsToken }
        : { image_url: adPayload.mediaUrl, caption: adPayload.cleanPrimaryText, access_token: adsToken };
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
          body: JSON.stringify({ creation_id: cBody.id, access_token: adsToken }),
          signal: AbortSignal.timeout(15000),
        });
        const pubBody = await pubRes.json().catch(() => ({}));
        results.instagram = {
          ok: pubRes.ok,
          mediaId: pubBody.id || null,
          containerId: cBody.id,
          error: pubBody.error?.message || null,
        };
      } else {
        results.instagram = {
          ok: cRes.ok,
          containerId: cBody.id || null,
          note: isVideo ? "Reels container queued for async processing" : null,
          error: cBody.error?.message || null,
        };
      }
    } catch (err) {
      results.instagram = { ok: false, error: err.message };
    }
  }

  // 2. Meta Paid Ads Manager v25.0 (Campaign -> AdSet -> AdCreative -> Ad, uses metaAccessToken)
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
          access_token: adsToken,
        }),
        signal: AbortSignal.timeout(15000),
      });
      const campBody = await campRes.json().catch(() => ({}));

      if (!campRes.ok || !campBody.id) {
        results.metaAdsManager = {
          ok: false,
          step: "create_campaign",
          status: campRes.status,
          error: campBody.error?.message || "Campaign creation failed",
        };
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
            access_token: adsToken,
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
            access_token: adsToken,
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
              access_token: adsToken,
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
