# AIP: Agent Interaction Protocol

**AIP, Agent Interaction Protocol**, is a model-neutral, framework-neutral, transport-extensible protocol for interoperable interaction between AI agents, platforms, tools, runtimes, and human participants.

> Status: **v0.1 draft**. AIP is not yet a stable standard, not production-certified, and does not provide legal compliance certification by itself.

![AIP Architecture](docs/assets/aip-architecture.svg)

## What AIP Solves

Modern agents are built with different models, frameworks, runtimes, and deployment styles. AIP defines a common interaction layer so these systems can communicate without being locked to one model provider or one agent framework.

AIP standardizes:

- Agent identity and capability discovery.
- Event envelopes for routing, tracing, idempotency, and payload transport.
- Message exchange between users, agents, platforms, tools, and runtimes.
- Long-running task lifecycle.
- HMAC-signed HTTP and Webhook interactions.
- Realtime event frame format for WebSocket-style transports.
- JSON Schemas, OpenAPI, SDK prototypes, examples, and conformance tests.

## Real Local Run

The repository includes runnable examples and conformance checks. The image below summarizes actual local runs from this repository.

![AIP Local Run Screenshot](docs/assets/aip-run-screenshot.svg)

## Repository Layout

```text
specs/       Protocol specifications.
schemas/     JSON Schema definitions.
openapi/     HTTP API definition.
sdks/        JavaScript and Python SDK prototypes.
examples/    Echo, Webhook, Research, Realtime, Reference Server, and multi-language demos.
reference/   Production-oriented reference implementations.
tests/       Conformance tests and fixtures.
docs/        Developer documentation.
releases/    Draft release notes.
proposals/   AIP Enhancement Proposal template.
Dockerfile   Container image for the Node reference server.
```

## Quickstart

Requirements:

- Node.js 20 or newer.
- Python 3.9 or newer.
- Ruby 2.6 or newer for the Ruby multi-language demo.

Run the core checks:

```sh
node tests/conformance/run-node-tests.mjs
python3 tests/conformance/run_python_tests.py
node tests/conformance/import-smoke.mjs
python3 tests/conformance/import_smoke.py
node tests/conformance/reference-node-server-smoke.mjs
node tests/conformance/check-artifacts.mjs
node tests/conformance/check-release.mjs
```

Expected result:

```text
JavaScript conformance: 16 passed, 0 failed
Python conformance:     11 passed, 0 failed
JavaScript imports:     17 passed, 0 failed
Python imports:         16 passed, 0 failed
Reference Node smoke:   11 passed, 0 failed
Artifact checks:        6 passed, 0 failed
Release checks:         3 passed, 0 failed
```

Run the Echo Agent examples:

```sh
node examples/echo-agent/echo.mjs
python3 examples/echo-agent/echo.py
```

Run the Research Agent long-task examples:

```sh
node examples/research-agent/research.mjs
python3 examples/research-agent/research.py
```

Run the realtime frame demo:

```sh
node examples/realtime-agent/frame-demo.mjs
```

## Multi-Language AIP Demos

AIP can be implemented in any language that can produce JSON and HMAC-SHA256 signatures. This repository includes working JavaScript, Python, and Ruby demos.

### JavaScript

```sh
node examples/multi-language/javascript/aip_client.mjs
```

The JavaScript demo:

- creates an AIP Message
- signs the request using HMAC-SHA256
- emits AIP-compatible headers
- returns an agent-style reply

### Python

```sh
python3 examples/multi-language/python/aip_client.py
```

The Python demo implements the same flow with the Python standard library.

### Ruby

```sh
ruby examples/multi-language/ruby/aip_client.rb
```

The Ruby demo implements the same flow using `json`, `digest`, and `openssl`.

All multi-language examples use demo credentials only:

```text
api_key=demo_api_key
secret=demo_secret
```

Do not use demo credentials in production.

## HTTP Reference Server

AIP includes a minimal zero-dependency Node.js HTTP reference server in `examples/reference-server`.

Start the server:

```sh
node examples/reference-server/server.mjs
```

Run the signed smoke client in another terminal:

```sh
node examples/reference-server/smoke-client.mjs
```

Implemented routes:

```text
GET  /.well-known/aip-agent.json
POST /aip/v1/events
POST /aip/v1/messages
POST /aip/v1/tasks
GET  /aip/v1/tasks/{task_id}
POST /aip/v1/tasks/{task_id}/cancel
```

The reference server demonstrates:

- Agent Card discovery
- Bearer authentication
- HMAC-SHA256 request verification
- nonce replay protection
- message handling
- in-memory task creation, lookup, and cancellation

## Production-Oriented Node Reference Server

The stronger reference implementation lives in `reference/node-server`. It is still not production-certified, but it includes a deployable baseline:

- signed task read/write routes
- strict JSON request handling
- schema validation
- `Idempotency-Key` enforcement and replay
- file-backed task state
- append-only audit log
- rate limiting
- nonce replay protection
- request/header/keep-alive timeouts
- graceful shutdown
- Dockerfile and Compose example
- automated smoke test

Run locally:

```sh
node reference/node-server/src/server.mjs
```

Run the signed smoke client:

```sh
node reference/node-server/smoke-client.mjs
```

Run the automated smoke test:

```sh
node tests/conformance/reference-node-server-smoke.mjs
```

Run with Docker Compose using environment-provided credentials:

```sh
export AIP_API_KEY="local_api_key_$(openssl rand -hex 16)"
export AIP_KEY_ID="local_key"
export AIP_SECRET="$(openssl rand -hex 32)"
docker compose up --build
```

See [Production-Oriented Node Reference Server](docs/production-reference-server.md) and [Production Readiness](PRODUCTION_READINESS.md).

## Webhook Agent

Run the local webhook server:

```sh
node examples/webhook-agent/server.mjs
```

Send a signed webhook message:

```sh
node examples/webhook-agent/send-signed-message.mjs
```

The webhook example verifies signed AIP Event Envelopes and returns an agent reply.

## Core Protocol Objects

### Agent Card

Agent Card declares identity, capabilities, modalities, transports, and auth schemes.

```json
{
  "aip_version": "0.1",
  "agent_id": "agent_example",
  "name": "Example Agent",
  "capabilities": ["chat.text", "task.execute"],
  "modalities": {
    "input": ["text/plain", "application/json"],
    "output": ["text/plain", "application/json"]
  },
  "transports": [
    {
      "type": "https",
      "endpoint": "https://agent.example.com/aip/v1"
    }
  ],
  "auth": {
    "schemes": ["bearer", "hmac-sha256"]
  }
}
```

### Event Envelope

All AIP events use a standard envelope for routing, tracing, and idempotency.

```json
{
  "aip_version": "0.1",
  "type": "message.created",
  "event_id": "evt_01J00000000000000000000000",
  "trace_id": "trace_01J00000000000000000000000",
  "source": {
    "type": "user",
    "id": "user_example"
  },
  "target": {
    "type": "agent",
    "id": "agent_example"
  },
  "created_at": "2026-04-26T10:30:00Z",
  "payload": {}
}
```

### Message

Messages carry multipart content.

```json
{
  "message_id": "msg_01J00000000000000000000000",
  "conversation_id": "conv_01J00000000000000000000000",
  "role": "user",
  "content": [
    {
      "type": "text/plain",
      "text": "Hello AIP"
    }
  ]
}
```

### Task

Tasks support long-running and asynchronous work.

```json
{
  "task_id": "task_01J00000000000000000000000",
  "type": "research.report.generate",
  "status": "created",
  "created_by": {
    "type": "user",
    "id": "user_example"
  },
  "created_at": "2026-04-26T10:30:00Z",
  "updated_at": "2026-04-26T10:30:00Z"
}
```

Task states:

```text
created -> queued -> accepted -> running -> streaming -> completed
                                   |          |            |
                                   |          |            -> failed
                                   |          -> awaiting_input
                                   -> cancelled / expired
```

## Signing

Signed HTTP and Webhook requests use:

```http
Authorization: Bearer <api_key>
X-AIP-Key-Id: <key_id>
X-AIP-Timestamp: <iso8601>
X-AIP-Nonce: <nonce>
X-AIP-Signature-256: sha256=<signature>
Idempotency-Key: <idempotency_key>
```

Signature base string:

```text
<method>
<path>
<timestamp>
<nonce>
<sha256(raw_body)>
```

## SDK Prototypes

### JavaScript

```js
import {
  AIPAgent,
  createSignedHeaders,
  verifySignedRequest
} from "./sdks/js/src/index.js";
```

### Python

```python
from aip import AIPAgent, create_signed_headers, verify_signed_request
```

The SDKs currently provide:

- signing helpers
- signed request verification
- nonce replay cache
- timestamp window validation
- task transition helpers
- realtime frame utilities
- lightweight object validators
- minimal agent handlers

## Schemas and Fixtures

Schemas:

```text
schemas/agent-card.schema.json
schemas/event-envelope.schema.json
schemas/message.schema.json
schemas/task.schema.json
schemas/error.schema.json
```

Fixtures:

```text
tests/fixtures/valid/
tests/fixtures/invalid/
```

The conformance suite validates both valid and invalid fixtures.

## Compatibility

AIP does not require a specific model or framework.

Expected integration pattern:

| Runtime / Framework | Integration Path |
|---|---|
| LangGraph | Wrap graph invocation in AIP message/task handlers |
| AutoGen | Expose agent messages through AIP Event Envelope |
| CrewAI | Map crew tasks to AIP Task |
| OpenAI Agents SDK | Map sessions, handoffs, and tracing metadata to AIP |
| Semantic Kernel | Map functions and planners to task/tool capabilities |
| Mastra | Map workflows and agents to AIP handlers |
| Pydantic AI | Use typed outputs with AIP Message/Task |
| Custom runtime | Implement schemas, signing, handlers, and conformance tests |

## Documentation

- [Quickstart](docs/quickstart.md)
- [API Reference](docs/api-reference.md)
- [SDK API](docs/sdk-api.md)
- [Architecture](docs/architecture.md)
- [Compatibility](docs/compatibility.md)
- [Realtime](docs/realtime.md)
- [Reference Server](docs/reference-server.md)
- [Production Reference Server](docs/production-reference-server.md)
- [Conformance](docs/conformance.md)
- [Security](docs/security.md)
- [Release Readiness](docs/release-readiness.md)
- [Production Readiness](PRODUCTION_READINESS.md)
- [FAQ](docs/faq.md)
- [Roadmap](ROADMAP.md)
- [v0.1.0-draft Release Notes](releases/v0.1.0-draft.md)

## Security Notice

This repository is an early protocol draft. Do not use it in production without:

- security review
- privacy review
- deployment-specific compliance review
- production-grade secret management
- rate limits and audit logs
- tool execution isolation
- human approval for high-impact actions

## Release Status

Current tag:

```text
v0.1.0-draft
```

Known limitations:

- SDKs are prototypes.
- WebSocket support currently includes frame utilities, not a full server.
- SSE and message queue transports are specified but not implemented.
- JSON Schema validation uses a zero-dependency subset validator in tests and the reference server.
- The production-oriented reference server still uses local file storage and in-memory nonce/rate-limit state.
- npm and Python package publishing smoke tests are not included.
- No independent security audit has been completed.
- No legal compliance certification is provided.

## License

Apache-2.0.
