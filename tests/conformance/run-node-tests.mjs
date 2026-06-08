import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  AIPAgent,
  NonceStore,
  buildSignatureBaseString,
  buildWebSocketUrl,
  canTransitionTask,
  createSignedHeaders,
  createHeartbeatEvent,
  decodeEventFrame,
  encodeEventFrame,
  isTimestampWithinWindow,
  signRequest,
  transitionTask,
  validateAgentCard,
  validateEventEnvelope,
  validateMessage,
  validateTask,
  verifySignedRequest,
  verifySignature
} from "../../sdks/js/src/index.js";
import { createSchemaValidator } from "./schema-validator.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../..");

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(root, relativePath), "utf8"));
}

function loadSchemaValidator() {
  const registry = {
    "common.schema.json": readJson("schemas/common.schema.json"),
    "agent-card.schema.json": readJson("schemas/agent-card.schema.json"),
    "event-envelope.schema.json": readJson("schemas/event-envelope.schema.json"),
    "message.schema.json": readJson("schemas/message.schema.json"),
    "task.schema.json": readJson("schemas/task.schema.json"),
    "error.schema.json": readJson("schemas/error.schema.json")
  };

  return {
    registry,
    validator: createSchemaValidator(registry)
  };
}

function assertRequiredKeys(object, keys, name) {
  for (const key of keys) {
    assert.ok(Object.hasOwn(object, key), `${name} missing ${key}`);
  }
}

function testSchemasExist() {
  const schemaFiles = [
    "schemas/common.schema.json",
    "schemas/agent-card.schema.json",
    "schemas/event-envelope.schema.json",
    "schemas/message.schema.json",
    "schemas/task.schema.json",
    "schemas/error.schema.json"
  ];

  for (const file of schemaFiles) {
    const schema = readJson(file);
    assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
    assert.ok(schema.title);
  }
}

function testAgentCardShape() {
  const card = readJson("examples/echo-agent/agent-card.json");
  assertRequiredKeys(
    card,
    ["aip_version", "agent_id", "name", "capabilities", "modalities", "transports", "auth"],
    "agent card"
  );
  assert.equal(card.aip_version, "0.1");
  assert.ok(card.capabilities.includes("chat.text"));
  assert.equal(validateAgentCard(card), true);
  assert.equal(validateAgentCard(readJson("examples/webhook-agent/agent-card.json")), true);

  const { registry, validator } = loadSchemaValidator();
  assert.equal(validator.validate(card, registry["agent-card.schema.json"]), true);
  assert.equal(validator.validate(readJson("examples/webhook-agent/agent-card.json"), registry["agent-card.schema.json"]), true);
  assert.equal(validator.validate(readJson("examples/research-agent/agent-card.json"), registry["agent-card.schema.json"]), true);
}

function createValidEvent() {
  return {
    aip_version: "0.1",
    type: "message.created",
    event_id: "evt_test",
    source: {
      type: "user",
      id: "user_test"
    },
    created_at: "2026-04-26T10:30:00Z",
    payload: {}
  };
}

function testEventEnvelopeShape() {
  const event = createValidEvent();

  assert.equal(validateEventEnvelope(event), true);
  assert.throws(() => validateEventEnvelope({ ...event, aip_version: "0.2" }));

  const { registry, validator } = loadSchemaValidator();
  assert.equal(validator.validate(event, registry["event-envelope.schema.json"]), true);
  assert.throws(() => validator.validate({ ...event, source: {} }, registry["event-envelope.schema.json"]));
}

function createValidMessage() {
  return {
    message_id: "msg_test",
    role: "user",
    content: [
      {
        type: "text/plain",
        text: "hello"
      }
    ]
  };
}

function testMessageShape() {
  const message = createValidMessage();

  assert.equal(validateMessage(message), true);
  assert.throws(() => validateMessage({ ...message, content: [] }));

  const { registry, validator } = loadSchemaValidator();
  assert.equal(validator.validate(message, registry["message.schema.json"]), true);
  assert.throws(() => validator.validate({ ...message, role: "invalid" }, registry["message.schema.json"]));
}

function createValidTask() {
  return {
    task_id: "task_test",
    type: "test",
    status: "created",
    created_by: {
      type: "agent",
      id: "agent_test"
    },
    created_at: "2026-04-26T10:30:00Z",
    updated_at: "2026-04-26T10:30:00Z"
  };
}

function testTaskShape() {
  const task = createValidTask();

  assert.equal(validateTask(task), true);
  assert.throws(() => validateTask({ ...task, created_by: {} }));

  const { registry, validator } = loadSchemaValidator();
  assert.equal(validator.validate(task, registry["task.schema.json"]), true);
  assert.throws(() => validator.validate({ ...task, status: "not_real" }, registry["task.schema.json"]));
}

function testErrorShape() {
  const error = {
    error: {
      code: "invalid_signature",
      message: "The request signature is invalid.",
      details: {},
      retryable: false
    }
  };

  const { registry, validator } = loadSchemaValidator();
  assert.equal(validator.validate(error, registry["error.schema.json"]), true);
  assert.throws(() => validator.validate({ error: { ...error.error, code: "bad_code" } }, registry["error.schema.json"]));
}

function testSchemaValidatorRejectsExtraProperties() {
  const event = {
    aip_version: "0.1",
    type: "message.created",
    event_id: "evt_test",
    source: {
      type: "user",
      id: "user_test"
    },
    created_at: "2026-04-26T10:30:00Z",
    payload: {}
  };

  const { registry, validator } = loadSchemaValidator();
  assert.throws(() => validator.validate({ ...event, unexpected: true }, registry["event-envelope.schema.json"]));
}

function testSchemaFixtures() {
  const { registry, validator } = loadSchemaValidator();
  const fixtureMap = [
    ["tests/fixtures/valid/agent-card.json", "agent-card.schema.json", true],
    ["tests/fixtures/valid/event-envelope.json", "event-envelope.schema.json", true],
    ["tests/fixtures/valid/message.json", "message.schema.json", true],
    ["tests/fixtures/valid/task.json", "task.schema.json", true],
    ["tests/fixtures/valid/error.json", "error.schema.json", true],
    ["tests/fixtures/invalid/agent-card-missing-id.json", "agent-card.schema.json", false],
    ["tests/fixtures/invalid/event-envelope-bad-version.json", "event-envelope.schema.json", false],
    ["tests/fixtures/invalid/message-empty-content.json", "message.schema.json", false],
    ["tests/fixtures/invalid/task-invalid-status.json", "task.schema.json", false],
    ["tests/fixtures/invalid/error-bad-code.json", "error.schema.json", false]
  ];

  for (const [fixturePath, schemaName, shouldPass] of fixtureMap) {
    const fixture = readJson(fixturePath);

    if (shouldPass) {
      assert.equal(validator.validate(fixture, registry[schemaName]), true, fixturePath);
    } else {
      assert.throws(() => validator.validate(fixture, registry[schemaName]), fixturePath);
    }
  }
}

function testSigning() {
  const rawBody = JSON.stringify({ hello: "aip" });
  const input = {
    method: "POST",
    path: "/aip/v1/events",
    timestamp: "2026-04-26T10:30:00Z",
    nonce: "nonce_test",
    rawBody,
    secret: "secret_test"
  };

  const baseString = buildSignatureBaseString(input);
  assert.equal(baseString.split("\n").length, 5);

  const signature = signRequest(input);
  assert.ok(signature.startsWith("sha256="));
  assert.equal(verifySignature({ ...input, signature }), true);
  assert.equal(verifySignature({ ...input, signature: signature.replace(/.$/, "0") }), false);
}

function testTimestampWindow() {
  const now = new Date("2026-04-26T10:30:00Z");
  assert.equal(isTimestampWithinWindow("2026-04-26T10:29:00Z", 300, now), true);
  assert.equal(isTimestampWithinWindow("2026-04-26T10:20:00Z", 300, now), false);
  assert.equal(isTimestampWithinWindow("not-a-date", 300, now), false);
}

function testNonceStore() {
  const store = new NonceStore({ ttlSeconds: 1 });
  assert.equal(store.checkAndStore("nonce_a", 1000), true);
  assert.equal(store.checkAndStore("nonce_a", 1000), false);
  assert.equal(store.checkAndStore("nonce_a", 3000), true);
}

function testSignedRequestVerification() {
  const rawBody = JSON.stringify({ hello: "aip" });
  const headers = createSignedHeaders({
    apiKey: "api_test",
    keyId: "key_test",
    secret: "secret_test",
    method: "POST",
    path: "/aip/v1/events",
    rawBody,
    timestamp: "2026-04-26T10:30:00Z",
    nonce: "nonce_test",
    idempotencyKey: "idem_test"
  });

  const nonceStore = new NonceStore();
  const valid = verifySignedRequest({
    method: "POST",
    path: "/aip/v1/events",
    headers,
    rawBody,
    secret: "secret_test",
    nonceStore,
    now: new Date("2026-04-26T10:30:01Z")
  });
  assert.equal(valid.ok, true);

  const replayed = verifySignedRequest({
    method: "POST",
    path: "/aip/v1/events",
    headers,
    rawBody,
    secret: "secret_test",
    nonceStore,
    now: new Date("2026-04-26T10:30:02Z")
  });
  assert.equal(replayed.ok, false);
  assert.equal(replayed.code, "invalid_signature");

  const badSignature = verifySignedRequest({
    method: "POST",
    path: "/aip/v1/events",
    headers: {
      ...headers,
      "X-AIP-Nonce": "nonce_other",
      "X-AIP-Signature-256": "sha256=bad"
    },
    rawBody,
    secret: "secret_test",
    now: new Date("2026-04-26T10:30:01Z")
  });
  assert.equal(badSignature.ok, false);
  assert.equal(badSignature.code, "invalid_signature");

  const replaySafetyStore = new NonceStore();
  const replaySafeHeaders = createSignedHeaders({
    apiKey: "api_test",
    keyId: "key_test",
    secret: "secret_test",
    method: "POST",
    path: "/aip/v1/events",
    rawBody,
    timestamp: "2026-04-26T10:30:00Z",
    nonce: "nonce_replay_safe"
  });
  const badSignatureWithStore = verifySignedRequest({
    method: "POST",
    path: "/aip/v1/events",
    headers: {
      ...replaySafeHeaders,
      "X-AIP-Signature-256": "sha256=bad"
    },
    rawBody,
    secret: "secret_test",
    nonceStore: replaySafetyStore,
    now: new Date("2026-04-26T10:30:01Z")
  });
  assert.equal(badSignatureWithStore.ok, false);

  const goodAfterBadSignature = verifySignedRequest({
    method: "POST",
    path: "/aip/v1/events",
    headers: replaySafeHeaders,
    rawBody,
    secret: "secret_test",
    nonceStore: replaySafetyStore,
    now: new Date("2026-04-26T10:30:02Z")
  });
  assert.equal(goodAfterBadSignature.ok, true);
}

function testSignedHeaders() {
  const headers = createSignedHeaders({
    apiKey: "api_test",
    keyId: "key_test",
    secret: "secret_test",
    method: "POST",
    path: "/aip/v1/messages",
    rawBody: "{}",
    timestamp: "2026-04-26T10:30:00Z",
    nonce: "nonce_test",
    idempotencyKey: "idem_test"
  });

  assert.equal(headers.Authorization, "Bearer api_test");
  assert.equal(headers["X-AIP-Key-Id"], "key_test");
  assert.equal(headers["X-AIP-Nonce"], "nonce_test");
  assert.equal(headers["Idempotency-Key"], "idem_test");
  assert.ok(headers["X-AIP-Signature-256"].startsWith("sha256="));
}

function testTaskTransitions() {
  assert.equal(canTransitionTask("created", "queued"), true);
  assert.equal(canTransitionTask("completed", "running"), false);

  const task = {
    task_id: "task_test",
    type: "test",
    status: "created",
    created_by: {
      type: "agent",
      id: "agent_test"
    },
    created_at: "2026-04-26T10:30:00Z",
    updated_at: "2026-04-26T10:30:00Z"
  };

  const updated = transitionTask(task, "queued", "2026-04-26T10:31:00Z");
  assert.equal(updated.status, "queued");
  assert.equal(updated.updated_at, "2026-04-26T10:31:00Z");
  assert.throws(() => transitionTask(updated, "completed"));
}

function testRealtimeFrames() {
  const url = buildWebSocketUrl({
    baseUrl: "wss://platform.example.com/aip/v1/ws",
    agentId: "agent_test",
    lastEventId: "evt_last"
  });

  assert.equal(url, "wss://platform.example.com/aip/v1/ws?agent_id=agent_test&last_event_id=evt_last");

  const heartbeat = createHeartbeatEvent({
    agentId: "agent_test",
    eventId: "evt_heartbeat",
    now: "2026-04-26T10:30:00Z"
  });

  const frame = encodeEventFrame(heartbeat);
  const decoded = decodeEventFrame(frame);

  assert.equal(decoded.type, "agent.heartbeat");
  assert.equal(decoded.source.id, "agent_test");
  assert.throws(() => decodeEventFrame(JSON.stringify({ aip_version: "0.2" })));
}

async function testAgentHandler() {
  const card = readJson("examples/echo-agent/agent-card.json");
  const agent = new AIPAgent({ agentCard: card });

  agent.onMessage(async (message, ctx) => ctx.replyText(`Echo: ${message.content[0].text}`));

  const response = await agent.handleEvent({
    aip_version: "0.1",
    type: "message.created",
    event_id: "evt_test",
    source: {
      type: "user",
      id: "user_test"
    },
    created_at: "2026-04-26T10:30:00Z",
    payload: {
      message_id: "msg_test",
      conversation_id: "conv_test",
      role: "user",
      content: [
        {
          type: "text/plain",
          text: "hello"
        }
      ]
    }
  });

  assert.equal(response.role, "agent");
  assert.equal(response.conversation_id, "conv_test");
  assert.equal(response.content[0].text, "Echo: hello");
}

const tests = [
  testSchemasExist,
  testAgentCardShape,
  testEventEnvelopeShape,
  testMessageShape,
  testTaskShape,
  testErrorShape,
  testSchemaValidatorRejectsExtraProperties,
  testSchemaFixtures,
  testSigning,
  testTimestampWindow,
  testNonceStore,
  testSignedRequestVerification,
  testSignedHeaders,
  testTaskTransitions,
  testRealtimeFrames,
  testAgentHandler
];

let passed = 0;

for (const test of tests) {
  await test();
  passed += 1;
  console.log(`ok ${passed} - ${test.name}`);
}

console.log(JSON.stringify({
  implementation: "aip-js-sdk",
  aip_version: "0.1",
  passed,
  failed: 0
}, null, 2));
