import { createSignedHeaders } from "../../sdks/js/src/index.js";

const apiKey = process.env.AIP_API_KEY || "dev_api_key";
const keyId = process.env.AIP_KEY_ID || "dev_key";
const secret = process.env.AIP_SECRET || "dev_secret";
const baseUrl = process.env.AIP_BASE_URL || "http://127.0.0.1:8791";

async function signedFetch(path, body) {
  const rawBody = JSON.stringify(body);
  const headers = createSignedHeaders({
    apiKey,
    keyId,
    secret,
    method: "POST",
    path,
    rawBody
  });

  const response = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: {
      ...headers,
      "Content-Type": "application/json"
    },
    body: rawBody
  });

  return {
    status: response.status,
    body: await response.json()
  };
}

async function signedGet(path) {
  const rawBody = "";
  const headers = createSignedHeaders({
    apiKey,
    keyId,
    secret,
    method: "GET",
    path,
    rawBody
  });

  const response = await fetch(`${baseUrl}${path}`, {
    method: "GET",
    headers
  });

  return {
    status: response.status,
    body: await response.json()
  };
}

async function unsignedGet(path) {
  const response = await fetch(`${baseUrl}${path}`);
  return {
    status: response.status,
    body: await response.json()
  };
}

const health = await unsignedGet("/healthz");
const ready = await unsignedGet("/readyz");
const agentCard = await unsignedGet("/.well-known/aip-agent.json");

const message = await signedFetch("/aip/v1/messages", {
  message_id: "msg_production_smoke",
  conversation_id: "conv_production_smoke",
  role: "user",
  content: [
    {
      type: "text/plain",
      text: "Hello production reference server"
    }
  ]
});

const task = await signedFetch("/aip/v1/tasks", {
  task_id: "task_production_smoke",
  type: "example.long_task",
  status: "created",
  created_by: {
    type: "user",
    id: "user_reference"
  },
  input: {
    topic: "AIP production reference server"
  },
  created_at: "2026-04-26T10:30:00Z",
  updated_at: "2026-04-26T10:30:00Z"
});

const taskStatus = await signedGet("/aip/v1/tasks/task_production_smoke");
const taskCancel = await signedFetch("/aip/v1/tasks/task_production_smoke/cancel", {});

const result = {
  health,
  ready,
  agentCard: {
    status: agentCard.status,
    agent_id: agentCard.body.agent_id
  },
  message,
  task,
  taskStatus,
  taskCancel
};

console.log(JSON.stringify(result, null, 2));

if (health.status !== 200 || ready.status !== 200 || message.status !== 200 || task.status !== 202 || taskStatus.status !== 200 || taskCancel.status !== 202) {
  process.exitCode = 1;
}
