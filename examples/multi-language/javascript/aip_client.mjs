import crypto from "node:crypto";

const secret = "demo_secret";

function sha256Hex(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function signRequest({ method, path, timestamp, nonce, rawBody }) {
  const baseString = [
    method.toUpperCase(),
    path,
    timestamp,
    nonce,
    sha256Hex(rawBody)
  ].join("\n");

  return `sha256=${crypto.createHmac("sha256", secret).update(baseString).digest("hex")}`;
}

const message = {
  message_id: "msg_js_demo",
  conversation_id: "conv_multi_language",
  role: "user",
  content: [
    {
      type: "text/plain",
      text: "Hello AIP from JavaScript"
    }
  ]
};

const rawBody = JSON.stringify(message);
const timestamp = "2026-04-26T10:30:00Z";
const nonce = "nonce_js_demo";
const headers = {
  Authorization: "Bearer demo_api_key",
  "X-AIP-Key-Id": "demo_key",
  "X-AIP-Timestamp": timestamp,
  "X-AIP-Nonce": nonce,
  "X-AIP-Signature-256": signRequest({
    method: "POST",
    path: "/aip/v1/messages",
    timestamp,
    nonce,
    rawBody
  }),
  "Idempotency-Key": "idem_js_demo"
};

const reply = {
  message_id: "msg_js_reply",
  conversation_id: message.conversation_id,
  role: "agent",
  content: [
    {
      type: "text/plain",
      text: `JavaScript agent received: ${message.content[0].text}`
    }
  ]
};

console.log(JSON.stringify({ language: "javascript", headers, message, reply }, null, 2));

