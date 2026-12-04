import crypto from "node:crypto";

export function sha256Normalized(value = "") {
  const clean = String(value || "").trim().toLowerCase();
  if (!clean) return undefined;
  return crypto.createHash("sha256").update(clean).digest("hex");
}

export function buildDeterministicEventId({ eventName = "Purchase", orderId = "", email = "", timestampDay = "" }) {
  const day = timestampDay || new Date().toISOString().slice(0, 10);
  const seed = `${eventName}|${orderId || email || "anon"}|${day}`;
  return crypto.createHash("sha256").update(seed).digest("hex").slice(0, 32);
}

export function buildUtmUrl(baseUrl, { source = "meta", medium = "social_organic", campaign = "autopilot", content = "slot_0" } = {}) {
  try {
    const u = new URL(baseUrl);
    u.searchParams.set("utm_source", source);
    u.searchParams.set("utm_medium", medium);
    u.searchParams.set("utm_campaign", campaign);
    u.searchParams.set("utm_content", content);
    return u.toString();
  } catch {
    return baseUrl;
  }
}

export async function relayMetaConversionsApi(config, eventInput = {}) {
  const eventName = eventInput.eventName || "Lead";
  const eventTime = Number(eventInput.eventTime || Math.floor(Date.now() / 1000));
  const eventId =
    eventInput.eventId ||
    buildDeterministicEventId({
      eventName,
      orderId: eventInput.orderId || eventInput.leadId || "",
      email: eventInput.email || "",
    });

  const userData = {
    em: eventInput.email ? [sha256Normalized(eventInput.email)] : undefined,
    ph: eventInput.phone ? [sha256Normalized(String(eventInput.phone).replace(/\D+/g, ""))] : undefined,
    client_ip_address: eventInput.ip || undefined,
    client_user_agent: eventInput.userAgent || undefined,
    fbc: eventInput.fbc || undefined,
    fbp: eventInput.fbp || undefined,
  };

  Object.keys(userData).forEach((k) => userData[k] === undefined && delete userData[k]);

  const capiPayload = {
    data: [
      {
        event_name: eventName,
        event_time: eventTime,
        event_id: eventId,
        action_source: "website",
        event_source_url: eventInput.sourceUrl || config.targetDomain,
        user_data: userData,
        custom_data: {
          currency: eventInput.currency || "IDR",
          value: Number(eventInput.value || 0),
        },
      },
    ],
  };

  const pixelId = eventInput.pixelId || config.metaPixelId || process.env.META_PIXEL_ID || "";
  if (eventInput.testEventCode && String(eventInput.testEventCode).trim()) {
    capiPayload.test_event_code = String(eventInput.testEventCode).trim();
  }
  if (!pixelId || !config.metaAccessToken) {
    return {
      ok: true,
      mode: "prepared_dry_run",
      eventId,
      emqFieldsHashed: Object.keys(userData),
      capiPayload,
      note: "Set META_PIXEL_ID and META_ACCESS_TOKEN to relay live to graph.facebook.com",
    };
  }

  const url = `https://graph.facebook.com/${config.metaGraphVersion}/${pixelId}/events?access_token=${encodeURIComponent(config.metaAccessToken)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(capiPayload),
    signal: AbortSignal.timeout(12000),
  });
  const body = await res.json().catch(() => ({}));
  return {
    ok: res.ok,
    mode: "live_capi_relayed",
    status: res.status,
    eventId,
    emqFieldsHashed: Object.keys(userData),
    metaResponse: body,
  };
}
