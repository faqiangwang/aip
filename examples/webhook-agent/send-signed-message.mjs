import { createSignedHeaders } from "../../sdks/js/src/index.js";

const apiKey = process.env.AIP_API_KEY || "dev_api_key";
const keyId = process.env.AIP_KEY_ID || "dev_key";
const secret = process.env.AIP_SECRET || "dev_secret";
const url = process.env.AIP_WEBHOOK_URL || "http://127.0.0.1:8787/aip/v1/events";

const event = {
  aip_version: "0.1",
  type: "message.created",
  event_id: `evt_${crypto.randomUUID()}`,
  source: {
    type: "user",
    id: "user_local"
  },
  target: {
    type: "agent",
    id: "agent_webhook_echo_001"
  },
  created_at: new Date().toISOString(),
  payload: {
    message_id: `msg_${crypto.randomUUID()}`,
    conversation_id: "conv_local",
    role: "user",
    content: [
      {
        type: "text/plain",
        text: "Hello signed webhook"
      }
    ]
  }
};

const rawBody = JSON.stringify(event);
const parsedUrl = new URL(url);
const path = `${parsedUrl.pathname}${parsedUrl.search}`;
const headers = createSignedHeaders({
  apiKey,
  keyId,
  secret,
  method: "POST",
  path,
  rawBody
});

const response = await fetch(url, {
  method: "POST",
  headers: {
    ...headers,
    "Content-Type": "application/json"
  },
  body: rawBody
});

const text = await response.text();
console.log(response.status);
console.log(text);
