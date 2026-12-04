import crypto from "node:crypto";

function hmac(key, data, enc) {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest(enc);
}

function sha256Hex(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function getSignatureKey(secretKey, dateStamp, region, service) {
  const kDate = hmac(`AWS4${secretKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  return hmac(kService, "aws4_request");
}

export async function s3SignedFetch({ endpoint, accessKey, secretKey, method, path, body = Buffer.alloc(0), contentType = "application/octet-stream", region = "us-east-1" }) {
  const url = new URL(`${endpoint.replace(/\/+$/, "")}${path}`);
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const payloadBuf = Buffer.isBuffer(body) ? body : Buffer.from(body);
  const payloadHash = sha256Hex(payloadBuf);

  const canonicalHeaders =
    `content-type:${contentType}\n` +
    `host:${url.host}\n` +
    `x-amz-content-sha256:${payloadHash}\n` +
    `x-amz-date:${amzDate}\n`;
  const signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";
  const canonicalRequest = [
    method,
    url.pathname,
    url.search ? url.search.slice(1) : "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${region}/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const signingKey = getSignatureKey(secretKey, dateStamp, region, "s3");
  const signature = hmac(signingKey, stringToSign, "hex");
  const authorization = `AWS4-HMAC-SHA256 Credential=${accessKey}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const headers = {
    "Content-Type": contentType,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
    Authorization: authorization,
  };

  return fetch(url.toString(), {
    method,
    headers,
    body: method === "GET" || method === "HEAD" ? undefined : payloadBuf,
    signal: AbortSignal.timeout(25000),
  });
}

let bucketReady = false;

export async function uploadAdCreativeToMinio(config, { fileName = "creative.png", mimeType = "image/png", base64Data = "" }) {
  const endpoint = config.minioPublicUrl || "https://bucket-production-804c1744.up.railway.app";
  const accessKey = config.minioAccessKey;
  const secretKey = config.minioSecretKey;
  if (!accessKey || !secretKey) {
    throw new Error("MinIO S3 credentials are not configured");
  }

  const bucket = "ads-media";
  if (!bucketReady) {
    // Idempotently create bucket & set public read policy so Meta/IG/TikTok APIs can fetch creatives directly
    await s3SignedFetch({
      endpoint,
      accessKey,
      secretKey,
      method: "PUT",
      path: `/${bucket}`,
      contentType: "text/plain",
    }).catch(() => {});

    const policy = JSON.stringify({
      Version: "2012-10-17",
      Statement: [
        {
          Effect: "Allow",
          Principal: { AWS: ["*"] },
          Action: ["s3:GetObject"],
          Resource: [`arn:aws:s3:::${bucket}/*`],
        },
      ],
    });
    await s3SignedFetch({
      endpoint,
      accessKey,
      secretKey,
      method: "PUT",
      path: `/${bucket}?policy=`,
      body: Buffer.from(policy, "utf8"),
      contentType: "application/json",
    }).catch(() => {});
    bucketReady = true;
  }

  const cleanBase64 = String(base64Data).replace(/^data:[^;]+;base64,/, "");
  const fileBuffer = Buffer.from(cleanBase64, "base64");
  const safeExt = (fileName.split(".").pop() || "bin").replace(/[^a-z0-9]/gi, "").toLowerCase() || "bin";
  const key = `${new Date().toISOString().slice(0, 10)}/${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${safeExt}`;

  const putRes = await s3SignedFetch({
    endpoint,
    accessKey,
    secretKey,
    method: "PUT",
    path: `/${bucket}/${key}`,
    body: fileBuffer,
    contentType: mimeType,
  });

  if (!putRes.ok) {
    const txt = await putRes.text().catch(() => "");
    throw new Error(`MinIO S3 upload failed HTTP ${putRes.status}: ${txt.slice(0, 180)}`);
  }

  const publicMediaUrl = `${endpoint.replace(/\/+$/, "")}/${bucket}/${key}`;
  return {
    ok: true,
    bucket,
    key,
    bytes: fileBuffer.length,
    mimeType,
    publicMediaUrl,
  };
}
