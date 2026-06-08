import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createSignedHeaders } from "../../sdks/js/src/index.js";
import { createApp } from "../../reference/node-server/src/app.mjs";
import { loadConfig } from "../../reference/node-server/src/config.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../..");

const dataDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), "aip-reference-node-"));
const agentCard = JSON.parse(fs.readFileSync(path.join(root, "reference/node-server/agent-card.json"), "utf8"));
const config = loadConfig({
  ...process.env,
  NODE_ENV: "development",
  HOST: "127.0.0.1",
  DATA_DIR: dataDir,
  AIP_API_KEY: "dev_api_key",
  AIP_KEY_ID: "dev_key",
  AIP_SECRET: "dev_secret"
});
const app = createApp({ config, agentCard });

await app.init();

await new Promise((resolve) => app.server.listen(0, "127.0.0.1", resolve));

const { port } = app.server.address();
const baseUrl = `http://127.0.0.1:${port}`;

function signedHeaders({ method, requestPath, rawBody, idempotencyKey }) {
  return createSignedHeaders({
    apiKey: config.apiKey,
    keyId: config.keyId,
    secret: config.secret,
    method,
    path: requestPath,
    rawBody,
    idempotencyKey
  });
}

async function requestJson(method, requestPath, body, signed = true, idempotencyKey) {
  const rawBody = body === undefined ? "" : JSON.stringify(body);
  const headers = signed ? signedHeaders({ method, requestPath, rawBody, idempotencyKey }) : {};

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${baseUrl}${requestPath}`, {
    method,
    headers,
    body: body === undefined ? undefined : rawBody
  });

  return {
    status: response.status,
    idempotentReplay: response.headers.get("x-idempotent-replay"),
    body: await response.json()
  };
}

try {
  const health = await requestJson("GET", "/healthz", undefined, false);
  assert.equal(health.status, 200);

  const ready = await requestJson("GET", "/readyz", undefined, false);
  assert.equal(ready.status, 200);

  const card = await requestJson("GET", "/.well-known/aip-agent.json", undefined, false);
  assert.equal(card.status, 200);
  assert.equal(card.body.agent_id, agentCard.agent_id);

  const message = await requestJson("POST", "/aip/v1/messages", {
    message_id: "msg_reference_smoke",
    conversation_id: "conv_reference_smoke",
    role: "user",
    content: [
      {
        type: "text/plain",
        text: "Hello AIP reference smoke"
      }
    ]
  });
  assert.equal(message.status, 200);
  assert.equal(message.body.role, "agent");

  const idempotentBody = {
    message_id: "msg_reference_idempotent",
    conversation_id: "conv_reference_smoke",
    role: "user",
    content: [
      {
        type: "text/plain",
        text: "Replay this response"
      }
    ]
  };
  const firstIdempotent = await requestJson("POST", "/aip/v1/messages", idempotentBody, true, "idem_reference_replay");
  const replayedIdempotent = await requestJson("POST", "/aip/v1/messages", idempotentBody, true, "idem_reference_replay");
  assert.equal(firstIdempotent.status, 200);
  assert.equal(replayedIdempotent.status, 200);
  assert.equal(replayedIdempotent.idempotentReplay, "true");
  assert.deepEqual(replayedIdempotent.body, firstIdempotent.body);

  const idempotencyConflict = await requestJson("POST", "/aip/v1/messages", {
    ...idempotentBody,
    content: [
      {
        type: "text/plain",
        text: "Different body"
      }
    ]
  }, true, "idem_reference_replay");
  assert.equal(idempotencyConflict.status, 409);

  const task = await requestJson("POST", "/aip/v1/tasks", {
    task_id: "task_reference_smoke",
    type: "example.long_task",
    status: "created",
    created_by: {
      type: "user",
      id: "user_reference"
    },
    input: {
      topic: "AIP reference smoke"
    },
    created_at: "2026-04-26T10:30:00Z",
    updated_at: "2026-04-26T10:30:00Z"
  });
  assert.equal(task.status, 202);

  const unsignedTaskRead = await requestJson("GET", "/aip/v1/tasks/task_reference_smoke", undefined, false);
  assert.equal(unsignedTaskRead.status, 401);

  const taskStatus = await requestJson("GET", "/aip/v1/tasks/task_reference_smoke");
  assert.equal(taskStatus.status, 200);
  assert.equal(taskStatus.body.task_id, "task_reference_smoke");

  const cancel = await requestJson("POST", "/aip/v1/tasks/task_reference_smoke/cancel", {});
  assert.equal(cancel.status, 202);
  assert.equal(cancel.body.status, "cancelled");

  const invalidJson = await fetch(`${baseUrl}/aip/v1/messages`, {
    method: "POST",
    headers: {
      ...signedHeaders({ method: "POST", requestPath: "/aip/v1/messages", rawBody: "not-json" }),
      "Content-Type": "application/json"
    },
    body: "not-json"
  });
  assert.equal(invalidJson.status, 400);

  console.log(JSON.stringify({
    implementation: "aip-reference-node-server",
    aip_version: "0.1",
    passed: 11,
    failed: 0
  }, null, 2));
} finally {
  await new Promise((resolve) => app.server.close(resolve));
  await fs.promises.rm(dataDir, { recursive: true, force: true });
}
