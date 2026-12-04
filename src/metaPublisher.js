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
    const activeAcct = adAccounts.find((a) => Number(a.accountStatus) === 1) || adAccounts[0] || null;
    const firstAcctWithPixel =
      (activeAcct && activeAcct.pixels.length > 0 ? activeAcct : null) ||
      adAccounts.find((a) => a.pixels.length > 0) ||
      activeAcct ||
      null;
    const firstPixel = firstAcctWithPixel?.pixels?.[0] || null;

    const autoSelected = {
      pageId: firstPage?.id || "",
      pageName: firstPage?.name || "",
      pageAccessToken: firstPage?.accessToken || "",
      igUserId: firstIgPage?.igUserId || "",
      igUsername: firstIgPage?.igUsername || "",
      adAccountId: activeAcct?.id || "",
      adAccountName: activeAcct?.name || "",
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

async function upsertSingleN8nFacebookCred(n8nBase, headers, existingItems, credName, tokenValue) {
  if (!tokenValue) return { synced: false, reason: "empty_token" };
  try {
    const match =
      existingItems.find((c) => c.type === "facebookGraphApi" && c.name === credName) ||
      (credName === "Facebook Graph API"
        ? existingItems.find((c) => c.type === "facebookGraphApi" && /facebook/i.test(c.name || ""))
        : null);

    if (match?.id) {
      const patchRes = await fetch(`${n8nBase}/api/v1/credentials/${encodeURIComponent(match.id)}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({
          name: credName,
          type: "facebookGraphApi",
          data: { accessToken: tokenValue },
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (patchRes.ok) {
        return { synced: true, action: "updated", credentialId: match.id, name: credName };
      }
    }

    const postRes = await fetch(`${n8nBase}/api/v1/credentials`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        name: credName,
        type: "facebookGraphApi",
        data: { accessToken: tokenValue },
      }),
      signal: AbortSignal.timeout(8000),
    });
    const postBody = await postRes.json().catch(() => ({}));
    return {
      synced: Boolean(postRes.ok),
      action: postRes.ok ? "created" : "post_failed",
      status: postRes.status,
      credentialId: postBody.id || match?.id || null,
      name: credName,
      error: postRes.ok ? null : postBody.message || null,
    };
  } catch (err) {
    return { synced: false, name: credName, error: err.message };
  }
}

export async function syncMetaTokenToN8n(config, tokensArg = "") {
  const n8nBase = (config?.n8nInternalUrl || "").replace(/\/+$/, "");
  const n8nApiKey = String(config?.n8nApiKey || "").trim();
  const userToken =
    typeof tokensArg === "object" && tokensArg !== null
      ? String(tokensArg.userToken || "").trim()
      : String(tokensArg || "").trim();
  const pageToken =
    typeof tokensArg === "object" && tokensArg !== null
      ? String(tokensArg.pageToken || userToken).trim()
      : String(tokensArg || "").trim();

  if (!n8nBase || !n8nApiKey || (!userToken && !pageToken)) {
    return { synced: false, reason: "missing_n8n_url_api_key_or_token" };
  }

  try {
    const headers = {
      "X-N8N-API-KEY": n8nApiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    };

    let existingItems = [];
    const listRes = await fetch(`${n8nBase}/api/v1/credentials?limit=100`, {
      headers,
      signal: AbortSignal.timeout(8000),
    }).catch(() => null);
    if (listRes && listRes.ok) {
      const listBody = await listRes.json().catch(() => ({}));
      existingItems = Array.isArray(listBody?.data) ? listBody.data : [];
    }

    const [pageCred, adsCred] = await Promise.all([
      upsertSingleN8nFacebookCred(n8nBase, headers, existingItems, "Facebook Graph API", pageToken || userToken),
      upsertSingleN8nFacebookCred(n8nBase, headers, existingItems, "Meta Ads Manager User API", userToken || pageToken),
    ]);

    return {
      synced: Boolean(pageCred.synced || adsCred.synced),
      pageCredential: pageCred,
      adsManagerCredential: adsCred,
      credentialId: pageCred.credentialId || adsCred.credentialId || null,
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

  const availablePages = Array.isArray(metaCfg.metaPagesCatalog)
    ? metaCfg.metaPagesCatalog.map((p) => ({
        id: String(p.id || ""),
        name: p.name || String(p.id || ""),
        igUserId: p.igUserId || "",
        igUsername: p.igUsername || "",
      }))
    : [];

  const availableAdAccounts = Array.isArray(metaCfg.metaAdAccountsCatalog)
    ? metaCfg.metaAdAccountsCatalog.map((a) => ({
        id: String(a.id || ""),
        accountId: a.accountId || "",
        name: a.name || String(a.id || ""),
        currency: a.currency || "IDR",
        accountStatus: a.accountStatus ?? null,
        pixels: Array.isArray(a.pixels) ? a.pixels : [],
      }))
    : [];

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
      availablePages,
      availableAdAccounts,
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
      availablePages,
      availableAdAccounts,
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
      availablePages,
      availableAdAccounts,
      oauthConfigured: Boolean(metaCfg.metaAppId && metaCfg.metaAppSecret),
      error: err.message,
    };
  }
}

function formatMetaGraphError(body, fallback = null) {
  const e = body?.error;
  if (!e) return fallback;
  const detail = [e.error_user_title, e.error_user_msg].filter(Boolean).join(" — ");
  return detail ? `${detail} (code ${e.code}/${e.error_subcode || 0})` : e.message || fallback;
}

export async function publishAdToMetaApis(metaCfg, adPayload) {
  const version = metaCfg.metaGraphVersion || "v25.0";
  const token = String(metaCfg.metaAccessToken || "").trim();
  const pageId = String(adPayload.metaPageId || metaCfg.metaPageId || "").trim();
  const catalogPage = Array.isArray(metaCfg.metaPagesCatalog)
    ? metaCfg.metaPagesCatalog.find((p) => String(p.id) === pageId)
    : null;
  const pageToken = String(
    catalogPage?.accessToken || (pageId === metaCfg.metaPageId ? metaCfg.metaPageAccessToken : "") || token
  ).trim();
  const igUserId = String(adPayload.metaIgUserId || catalogPage?.igUserId || metaCfg.metaIgUserId || "").trim();
  const rawAcct = String(adPayload.metaAdAccountId || metaCfg.metaAdAccountId || "").trim();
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
  const results = {
    executed: true,
    graphVersion: version,
    selectedPageId: pageId || null,
    selectedAdAccountId: adAccountId || null,
  };

  // 1. Organic FB Page + IG Business Publishing (auto-resolved per-page permanent accessToken + 15s/20s Delayed First Comment)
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
          pageId,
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
          pageId,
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
      results.facebookPage = { ok: false, pageId, error: err.message };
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

  // 2. Meta Paid Ads Manager v25.0 (ODAX Objective + CBO/ABO + Bid Strategy + Pro Targeting + adimages + Dynamic Creative DCO)
  if (channels.includes("meta_paid_ads") && adAccountId && pageId) {
    const adStatus = adPayload.metaAdStatus === "ACTIVE" ? "ACTIVE" : "PAUSED";
    const allowedObjectives = [
      "OUTCOME_TRAFFIC",
      "OUTCOME_SALES",
      "OUTCOME_LEADS",
      "OUTCOME_ENGAGEMENT",
      "OUTCOME_AWARENESS",
    ];
    const objective = allowedObjectives.includes(adPayload.objective)
      ? adPayload.objective
      : "OUTCOME_TRAFFIC";
    const budgetMode = adPayload.budgetMode === "CBO" ? "CBO" : "ABO";
    const allowedBids = ["LOWEST_COST_WITHOUT_CAP", "COST_CAP", "BID_CAP", "LOWEST_COST_WITH_MIN_ROAS"];
    const bidStrategy = allowedBids.includes(adPayload.bidStrategy)
      ? adPayload.bidStrategy
      : "LOWEST_COST_WITHOUT_CAP";
    const dailyBudget = Math.max(20000, Number(adPayload.dailyBudgetIdr || 150000));
    const pixelId = String(adPayload.pixelId || metaCfg.metaPixelId || "").trim();

    try {
      // Optional native image (/adimages) or video (/advideos) upload for hash/video_id creative & DCO support
      let imageHash = null;
      let videoId = null;
      let videoThumbUrl = adPayload.thumbnailUrl || `${metaCfg.selfPublicUrl || "https://seo-ads-autopilot-production.up.railway.app"}/og-banner.svg`;
      if (isVideo && adPayload.mediaUrl) {
        try {
          const vidRes = await fetch(`https://graph.facebook.com/${version}/${encodeURIComponent(adAccountId)}/advideos`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              file_url: adPayload.mediaUrl,
              name: adPayload.fileName || adPayload.campaignName || "cloud-video.mp4",
              access_token: adsToken,
            }),
            signal: AbortSignal.timeout(25000),
          });
          const vidBody = await vidRes.json().catch(() => ({}));
          if (vidRes.ok && vidBody.id) {
            videoId = String(vidBody.id);
            const picRes = await fetch(
              `https://graph.facebook.com/${version}/${encodeURIComponent(videoId)}?fields=picture&access_token=${encodeURIComponent(adsToken)}`,
              { signal: AbortSignal.timeout(8000) }
            ).catch(() => null);
            if (picRes && picRes.ok) {
              const picBody = await picRes.json().catch(() => ({}));
              if (picBody.picture) videoThumbUrl = picBody.picture;
            }
          }
        } catch {
          videoId = null;
        }
      } else if (!isVideo && adPayload.cleanBase64) {
        try {
          const cleanB64 = String(adPayload.cleanBase64).replace(/^data:[^;]+;base64,/, "");
          const imgRes = await fetch(`https://graph.facebook.com/${version}/${encodeURIComponent(adAccountId)}/adimages`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              bytes: cleanB64,
              name: adPayload.fileName || "cloud-creative.png",
              access_token: adsToken,
            }),
            signal: AbortSignal.timeout(15000),
          });
          const imgBody = await imgRes.json().catch(() => ({}));
          if (imgRes.ok && imgBody.images) {
            imageHash = Object.values(imgBody.images)[0]?.hash || null;
          }
        } catch {
          imageHash = null;
        }
      }

      const cleanWa = adPayload.whatsappNumber
        ? String(adPayload.whatsappNumber).replace(/\D+/g, "").replace(/^0/, "62")
        : "";
      const waTarget =
        adPayload.useWhatsappLink && cleanWa
          ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(adPayload.whatsappPrefill || `Halo, saya tertarik dengan promo ${adPayload.campaignName}`)}`
          : null;
      const targetUrl = waTarget || adPayload.shortUrl || adPayload.destinationUrl;

      const campaignPayload = {
        name: adPayload.campaignName,
        objective,
        status: adStatus,
        special_ad_categories: [],
        access_token: adsToken,
      };
      if (budgetMode === "CBO") {
        campaignPayload.daily_budget = dailyBudget;
        campaignPayload.bid_strategy = bidStrategy;
      } else {
        campaignPayload.is_adset_budget_sharing_enabled = Boolean(adPayload.adsetBudgetSharing);
      }

      const campRes = await fetch(`https://graph.facebook.com/${version}/${encodeURIComponent(adAccountId)}/campaigns`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(campaignPayload),
        signal: AbortSignal.timeout(15000),
      });
      const campBody = await campRes.json().catch(() => ({}));

      if (!campRes.ok || !campBody.id) {
        results.metaAdsManager = {
          ok: false,
          adAccountId,
          objective,
          budgetMode,
          step: "create_campaign",
          status: campRes.status,
          error: formatMetaGraphError(campBody, "Campaign creation failed"),
        };
      } else {
        let optimizationGoal = "LINK_CLICKS";
        let destinationType;
        let promotedObject;
        if (["OUTCOME_SALES", "OUTCOME_LEADS"].includes(objective) && pixelId) {
          optimizationGoal = "OFFSITE_CONVERSIONS";
          promotedObject = {
            pixel_id: pixelId,
            custom_event_type:
              adPayload.conversionEvent || (objective === "OUTCOME_SALES" ? "PURCHASE" : "LEAD"),
          };
        } else if (objective === "OUTCOME_TRAFFIC") {
          optimizationGoal = "LINK_CLICKS";
          destinationType = "WEBSITE";
          promotedObject = { page_id: pageId };
        } else if (objective === "OUTCOME_AWARENESS") {
          optimizationGoal = "REACH";
        } else if (objective === "OUTCOME_ENGAGEMENT") {
          optimizationGoal = "POST_ENGAGEMENT";
          promotedObject = { page_id: pageId };
        }

        const targeting = {
          geo_locations:
            Array.isArray(adPayload.cities) && adPayload.cities.length > 0
              ? {
                  cities: adPayload.cities.map((c) => ({
                    key: String(c.key || c),
                    radius: 25,
                    distance_unit: "kilometer",
                  })),
                }
              : { countries: ["ID"] },
          age_min: Math.max(18, Math.min(65, Number(adPayload.ageMin || 18))),
          age_max: Math.max(18, Math.min(65, Number(adPayload.ageMax || 55))),
          targeting_automation: {
            advantage_audience: adPayload.advantageAudience === false ? 0 : 1,
          },
        };
        if (targeting.age_min > targeting.age_max) {
          targeting.age_max = targeting.age_min;
        }
        if (adPayload.gender === "male") targeting.genders = [1];
        else if (adPayload.gender === "female") targeting.genders = [2];

        if (Array.isArray(adPayload.interests) && adPayload.interests.length > 0) {
          targeting.flexible_spec = [
            {
              interests: adPayload.interests.map((i) => ({
                id: String(i.id),
                name: i.name || String(i.id),
              })),
            },
          ];
        }
        if (Array.isArray(adPayload.includeAudienceIds) && adPayload.includeAudienceIds.length > 0) {
          targeting.custom_audiences = adPayload.includeAudienceIds.map((id) => ({ id: String(id) }));
        }
        if (Array.isArray(adPayload.excludeAudienceIds) && adPayload.excludeAudienceIds.length > 0) {
          targeting.exclusions = {
            custom_audiences: adPayload.excludeAudienceIds.map((id) => ({ id: String(id) })),
          };
        }

        const placementPreset = String(adPayload.placementPreset || "ADVANTAGE_PLUS").toUpperCase();
        if (placementPreset === "REELS_STORIES_ONLY") {
          targeting.publisher_platforms = ["facebook", "instagram"];
          targeting.facebook_positions = ["facebook_reels", "story"];
          targeting.instagram_positions = ["reels", "story"];
        } else if (placementPreset === "FEEDS_NO_AUDIENCE_NETWORK") {
          targeting.publisher_platforms = ["facebook", "instagram"];
          targeting.facebook_positions = ["feed", "facebook_reels"];
          targeting.instagram_positions = ["stream", "reels", "story"];
        }

        const titleVariants = (Array.isArray(adPayload.headlineVariants) ? adPayload.headlineVariants : [])
          .map((t) => String(t || "").trim())
          .filter(Boolean);
        const bodyVariants = (Array.isArray(adPayload.primaryTextVariants) ? adPayload.primaryTextVariants : [])
          .map((t) => String(t || "").trim())
          .filter(Boolean);
        const useCarousel =
          String(adPayload.adFormat || "").toUpperCase() === "CAROUSEL" &&
          Array.isArray(adPayload.carouselCards) &&
          adPayload.carouselCards.length >= 2;
        const useDco = !useCarousel && Boolean(adPayload.dcoEnabled) && (titleVariants.length > 1 || bodyVariants.length > 1);

        const adsetPayload = {
          name: `${adPayload.campaignName} - ${useCarousel ? "Carousel Pro" : useDco ? "DCO Advantage+" : "Pro Targeting"}`,
          campaign_id: campBody.id,
          billing_event: "IMPRESSIONS",
          optimization_goal: optimizationGoal,
          targeting,
          status: adStatus,
          access_token: adsToken,
        };
        if (budgetMode === "ABO") {
          adsetPayload.daily_budget = dailyBudget;
          adsetPayload.bid_strategy = bidStrategy;
        }
        if (destinationType) adsetPayload.destination_type = destinationType;
        if (promotedObject) adsetPayload.promoted_object = promotedObject;
        if (useDco) adsetPayload.is_dynamic_creative = true;
        if (["COST_CAP", "BID_CAP"].includes(bidStrategy)) {
          adsetPayload.bid_amount = Math.max(500, Number(adPayload.bidAmountIdr || 25000));
        } else if (bidStrategy === "LOWEST_COST_WITH_MIN_ROAS") {
          adsetPayload.roas_average_floor = Math.round(Math.max(0.5, Number(adPayload.minRoasFloor || 2)) * 10000);
        }

        const adsetRes = await fetch(`https://graph.facebook.com/${version}/${encodeURIComponent(adAccountId)}/adsets`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(adsetPayload),
          signal: AbortSignal.timeout(15000),
        });
        const adsetBody = await adsetRes.json().catch(() => ({}));

        let creativePayload;
        if (useCarousel) {
          creativePayload = {
            name: `${adPayload.campaignName} Carousel Creative`,
            object_story_spec: {
              page_id: pageId,
              link_data: {
                link: targetUrl,
                message: adPayload.cleanPrimaryText,
                multi_share_end_card: false,
                child_attachments: adPayload.carouselCards.slice(0, 10).map((card) => ({
                  name: card.headline || adPayload.headline,
                  description: card.description || "",
                  link: card.link || targetUrl,
                  picture: card.imageUrl || adPayload.mediaUrl,
                  call_to_action: {
                    type: adPayload.cta || "SHOP_NOW",
                    value: { link: card.link || targetUrl },
                  },
                })),
              },
            },
            access_token: adsToken,
          };
        } else if (useDco) {
          creativePayload = {
            name: `${adPayload.campaignName} DCO Creative`,
            object_story_spec: { page_id: pageId },
            asset_feed_spec: {
              ...(isVideo && videoId
                ? { videos: [{ video_id: videoId }] }
                : { images: imageHash ? [{ hash: imageHash }] : [{ url: adPayload.mediaUrl }] }),
              bodies: (bodyVariants.length ? bodyVariants : [adPayload.cleanPrimaryText]).slice(0, 5).map((text) => ({ text })),
              titles: (titleVariants.length ? titleVariants : [adPayload.headline]).slice(0, 5).map((text) => ({ text })),
              descriptions: [{ text: adPayload.description || adPayload.headline || "Pelajari selengkapnya" }],
              call_to_action_types: [adPayload.cta || "LEARN_MORE"],
              link_urls: [{ website_url: targetUrl }],
              ad_formats: ["AUTOMATIC_FORMAT"],
            },
            access_token: adsToken,
          };
        } else if (isVideo && videoId) {
          creativePayload = {
            name: `${adPayload.campaignName} Video Creative`,
            object_story_spec: {
              page_id: pageId,
              video_data: {
                video_id: videoId,
                image_url: videoThumbUrl,
                title: adPayload.headline,
                message: adPayload.cleanPrimaryText,
                call_to_action: {
                  type: adPayload.cta || "LEARN_MORE",
                  value: { link: targetUrl },
                },
              },
            },
            access_token: adsToken,
          };
        } else {
          creativePayload = {
            name: `${adPayload.campaignName} Creative`,
            object_story_spec: {
              page_id: pageId,
              link_data: {
                link: targetUrl,
                message: adPayload.cleanPrimaryText,
                name: adPayload.headline,
                ...(imageHash ? { image_hash: imageHash } : !isVideo ? { picture: adPayload.mediaUrl } : {}),
                call_to_action: {
                  type: adPayload.cta || "LEARN_MORE",
                  value: { link: targetUrl },
                },
              },
            },
            access_token: adsToken,
          };
        }

        const crRes = await fetch(`https://graph.facebook.com/${version}/${encodeURIComponent(adAccountId)}/adcreatives`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(creativePayload),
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
          adAccountId,
          pageId,
          objective,
          budgetMode,
          bidStrategy,
          optimizationGoal,
          adFormat: useCarousel ? "CAROUSEL" : useDco ? "DCO" : isVideo ? "VIDEO" : "SINGLE_IMAGE",
          placementPreset,
          ctwaUrl: waTarget || null,
          dcoEnabled: useDco,
          imageHash,
          videoId,
          launchMode: adStatus,
          campaignId: campBody.id,
          adsetId: adsetBody.id || null,
          creativeId: crBody.id || null,
          adId: adBody.id || null,
          adsetError: formatMetaGraphError(adsetBody, null),
          creativeError: formatMetaGraphError(crBody, null),
          error: formatMetaGraphError(adsetBody) || formatMetaGraphError(crBody) || formatMetaGraphError(adBody) || null,
        };
      }
    } catch (err) {
      results.metaAdsManager = { ok: false, adAccountId, error: err.message };
    }
  }

  return results;
}
