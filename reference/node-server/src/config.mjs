import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../../..");

function intFromEnv(value, fallback) {
  if (value === undefined || value === "") {
    return fallback;
  }

  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`Invalid positive integer value: ${value}`);
  }
  return parsed;
}

function ensureProductionSecret(name, value) {
  const developmentValues = new Set(["dev_api_key", "dev_key", "dev_secret", "demo_api_key", "demo_secret"]);

  if (!value) {
    throw new Error(`Missing production configuration: ${name}`);
  }

  if (developmentValues.has(value)) {
    throw new Error(`${name} must not use a development credential in production.`);
  }

  if (name === "AIP_SECRET" && value.length < 32) {
    throw new Error("AIP_SECRET must be at least 32 characters in production.");
  }
}

export function loadConfig(env = process.env) {
  const nodeEnv = env.NODE_ENV || "development";
  const production = nodeEnv === "production";
  const apiKey = env.AIP_API_KEY || (production ? "" : "dev_api_key");
  const keyId = env.AIP_KEY_ID || (production ? "" : "dev_key");
  const secret = env.AIP_SECRET || (production ? "" : "dev_secret");

  if (production) {
    const missing = [];
    if (!apiKey) missing.push("AIP_API_KEY");
    if (!keyId) missing.push("AIP_KEY_ID");
    if (!secret) missing.push("AIP_SECRET");
    if (missing.length > 0) {
      throw new Error(`Missing production configuration: ${missing.join(", ")}`);
    }

    ensureProductionSecret("AIP_API_KEY", apiKey);
    ensureProductionSecret("AIP_KEY_ID", keyId);
    ensureProductionSecret("AIP_SECRET", secret);
  }

  return {
    nodeEnv,
    production,
    host: env.HOST || "127.0.0.1",
    port: intFromEnv(env.PORT, 8791),
    apiKey,
    keyId,
    secret,
    dataDir: env.DATA_DIR || path.join(root, "data", "reference-node-server"),
    maxBodyBytes: intFromEnv(env.MAX_BODY_BYTES, 1024 * 1024),
    rateLimitWindowMs: intFromEnv(env.RATE_LIMIT_WINDOW_MS, 60_000),
    rateLimitMax: intFromEnv(env.RATE_LIMIT_MAX, 60),
    nonceTtlSeconds: intFromEnv(env.NONCE_TTL_SECONDS, 300),
    signatureWindowSeconds: intFromEnv(env.SIGNATURE_WINDOW_SECONDS, 300),
    requestTimeoutMs: intFromEnv(env.REQUEST_TIMEOUT_MS, 30_000),
    headersTimeoutMs: intFromEnv(env.HEADERS_TIMEOUT_MS, 35_000),
    keepAliveTimeoutMs: intFromEnv(env.KEEP_ALIVE_TIMEOUT_MS, 5_000),
    shutdownTimeoutMs: intFromEnv(env.SHUTDOWN_TIMEOUT_MS, 10_000),
    root
  };
}
