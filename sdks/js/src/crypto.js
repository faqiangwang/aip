import crypto from "node:crypto";

export function sha256Hex(input) {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export function buildSignatureBaseString({ method, path, timestamp, nonce, rawBody }) {
  return [
    method.toUpperCase(),
    path,
    timestamp,
    nonce,
    sha256Hex(rawBody)
  ].join("\n");
}

export function signRequest({ method, path, timestamp, nonce, rawBody, secret }) {
  const baseString = buildSignatureBaseString({
    method,
    path,
    timestamp,
    nonce,
    rawBody
  });

  const signature = crypto
    .createHmac("sha256", secret)
    .update(baseString)
    .digest("hex");

  return `sha256=${signature}`;
}

export function verifySignature({ method, path, timestamp, nonce, rawBody, secret, signature }) {
  const expected = signRequest({
    method,
    path,
    timestamp,
    nonce,
    rawBody,
    secret
  });

  const expectedBuffer = Buffer.from(expected);
  const actualBuffer = Buffer.from(signature || "");

  if (expectedBuffer.length !== actualBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuffer, actualBuffer);
}

export function isTimestampWithinWindow(timestamp, windowSeconds = 300, now = new Date()) {
  const parsed = new Date(timestamp);

  if (Number.isNaN(parsed.getTime())) {
    return false;
  }

  const diffMs = Math.abs(now.getTime() - parsed.getTime());
  return diffMs <= windowSeconds * 1000;
}

export class NonceStore {
  constructor({ ttlSeconds = 300 } = {}) {
    this.ttlSeconds = ttlSeconds;
    this.seen = new Map();
  }

  has(nonce, now = Date.now()) {
    this.prune(now);
    return this.seen.has(nonce);
  }

  add(nonce, now = Date.now()) {
    this.prune(now);
    this.seen.set(nonce, now + this.ttlSeconds * 1000);
  }

  checkAndStore(nonce, now = Date.now()) {
    if (this.has(nonce, now)) {
      return false;
    }

    this.add(nonce, now);
    return true;
  }

  prune(now = Date.now()) {
    for (const [nonce, expiresAt] of this.seen.entries()) {
      if (expiresAt <= now) {
        this.seen.delete(nonce);
      }
    }
  }
}

export function verifySignedRequest({
  method,
  path,
  headers,
  rawBody,
  secret,
  nonceStore,
  windowSeconds = 300,
  now = new Date()
}) {
  const timestamp = headers["x-aip-timestamp"] || headers["X-AIP-Timestamp"];
  const nonce = headers["x-aip-nonce"] || headers["X-AIP-Nonce"];
  const signature = headers["x-aip-signature-256"] || headers["X-AIP-Signature-256"];

  if (!timestamp || !nonce || !signature) {
    return {
      ok: false,
      code: "invalid_request",
      message: "Missing AIP signature headers."
    };
  }

  if (!isTimestampWithinWindow(timestamp, windowSeconds, now)) {
    return {
      ok: false,
      code: "invalid_signature",
      message: "AIP timestamp is outside the allowed window."
    };
  }

  const valid = verifySignature({
    method,
    path,
    timestamp,
    nonce,
    rawBody,
    secret,
    signature
  });

  if (!valid) {
    return {
      ok: false,
      code: "invalid_signature",
      message: "AIP request signature is invalid."
    };
  }

  if (nonceStore && !nonceStore.checkAndStore(nonce, now.getTime())) {
    return {
      ok: false,
      code: "invalid_signature",
      message: "AIP nonce has already been used."
    };
  }

  return {
    ok: true
  };
}

export function createSignedHeaders({
  apiKey,
  keyId,
  secret,
  method,
  path,
  rawBody,
  timestamp = new Date().toISOString(),
  nonce = crypto.randomUUID(),
  idempotencyKey = crypto.randomUUID()
}) {
  return {
    Authorization: `Bearer ${apiKey}`,
    "X-AIP-Key-Id": keyId,
    "X-AIP-Timestamp": timestamp,
    "X-AIP-Nonce": nonce,
    "X-AIP-Signature-256": signRequest({
      method,
      path,
      timestamp,
      nonce,
      rawBody,
      secret
    }),
    "Idempotency-Key": idempotencyKey
  };
}
