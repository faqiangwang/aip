import { createSignedHeaders } from "../../sdks/js/src/index.js";

const apiKey = process.env.AIP_API_KEY || "dev_api_key";
const keyId = process.env.AIP_KEY_ID || "dev_key";
const secret = process.env.AIP_SECRET || "dev_secret";
const baseUrl = process.env.AIP_BASE_URL || "http://127.0.0.1:8790";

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

const agentCardResponse = await fetch(`${baseUrl}/.well-known/aip-agent.json`);
console.log("agent-card", agentCardResponse.status, await agentCardResponse.json());

const messageResult = await signedFetch("/aip/v1/messages", {
  message_id: "msg_reference_smoke",
  conversation_id: "conv_reference_smoke",
  role: "user",
  content: [
    {
      type: "text/plain",
      text: "Hello reference server"
    }
  ]
});
console.log("message", JSON.stringify(messageResult, null, 2));

const taskResult = await signedFetch("/aip/v1/tasks", {
  task_id: "task_reference_smoke",
  type: "example.long_task",
  status: "created",
  created_by: {
    type: "user",
    id: "user_reference"
  },
  input: {
    topic: "AIP reference server"
  },
  created_at: "2026-04-26T10:30:00Z",
  updated_at: "2026-04-26T10:30:00Z"
});
console.log("task-create", JSON.stringify(taskResult, null, 2));

const taskStatusResponse = await fetch(`${baseUrl}/aip/v1/tasks/task_reference_smoke`);
console.log("task-get", taskStatusResponse.status, await taskStatusResponse.json());

const cancelResult = await signedFetch("/aip/v1/tasks/task_reference_smoke/cancel", {});
console.log("task-cancel", JSON.stringify(cancelResult, null, 2));
