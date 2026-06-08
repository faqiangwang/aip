# AIP: Agent Interaction Protocol

AIP is a model-neutral, framework-neutral, transport-extensible protocol for interoperable interaction between agents, platforms, tools, runtimes, and human participants.

This repository contains the v0.1 draft specification, JSON Schemas, OpenAPI definition, SDK prototypes, examples, and conformance tests.

## Status

Draft. Not yet a stable standard.

## Repository Layout

```text
specs/       Protocol specifications.
schemas/     JSON Schema definitions.
openapi/     HTTP API definition.
sdks/        SDK prototypes.
examples/    Example AIP agents.
tests/       Conformance tests.
outputs/     Planning and review documents.
```

## Documentation

- [Quickstart](docs/quickstart.md)
- [API Reference](docs/api-reference.md)
- [SDK API](docs/sdk-api.md)
- [Architecture](docs/architecture.md)
- [Compatibility](docs/compatibility.md)
- [Realtime](docs/realtime.md)
- [Reference Server](docs/reference-server.md)
- [Conformance](docs/conformance.md)
- [Security](docs/security.md)
- [Release Readiness](docs/release-readiness.md)
- [FAQ](docs/faq.md)
- [Roadmap](ROADMAP.md)
- [v0.1.0-draft Release Notes](releases/v0.1.0-draft.md)

## MVP Scope

- Agent Card
- Event Envelope
- Message
- Task
- Standard Error
- HTTP transport
- Webhook signing
- HMAC-SHA256 verification
- JavaScript SDK prototype
- Python SDK prototype
- Echo Agent example
- Conformance tests

## Quickstart

Run the JavaScript conformance tests:

```sh
npm test
```

If npm is unavailable:

```sh
node tests/conformance/run-node-tests.mjs
```

Run all local checks directly:

```sh
node tests/conformance/run-node-tests.mjs
python3 tests/conformance/run_python_tests.py
node tests/conformance/import-smoke.mjs
python3 tests/conformance/import_smoke.py
node tests/conformance/check-artifacts.mjs
node tests/conformance/check-release.mjs
```

Run the JavaScript Echo Agent example:

```sh
node examples/echo-agent/echo.mjs
```

Run the Python Echo Agent example:

```sh
python3 examples/echo-agent/echo.py
```

Run the Research Agent long-task example:

```sh
node examples/research-agent/research.mjs
python3 examples/research-agent/research.py
```

Run the realtime frame demo:

```sh
node examples/realtime-agent/frame-demo.mjs
```

Run the HTTP reference server:

```sh
node examples/reference-server/server.mjs
```

In another terminal:

```sh
node examples/reference-server/smoke-client.mjs
```

Run the local Webhook Agent example:

```sh
node examples/webhook-agent/server.mjs
```

In another terminal:

```sh
node examples/webhook-agent/send-signed-message.mjs
```

## Implemented Draft Artifacts

- `schemas/agent-card.schema.json`
- `schemas/event-envelope.schema.json`
- `schemas/message.schema.json`
- `schemas/task.schema.json`
- `schemas/error.schema.json`
- `openapi/aip-v1.yaml`
- `sdks/js/src`
- `sdks/python/aip`
- `examples/echo-agent`
- `examples/webhook-agent`
- `examples/research-agent`
- `examples/realtime-agent`
- `examples/reference-server`
- `tests/conformance/run-node-tests.mjs`
- `tests/conformance/run_python_tests.py`
- `tests/conformance/import-smoke.mjs`
- `tests/conformance/import_smoke.py`
- `tests/conformance/check-artifacts.mjs`
- `tests/conformance/check-release.mjs`
- `docs/quickstart.md`
- `docs/conformance.md`
- `docs/security.md`
- `docs/sdk-api.md`
- `docs/realtime.md`
- `docs/reference-server.md`
- `docs/api-reference.md`
- `docs/release-readiness.md`
- `docs/architecture.md`
- `docs/compatibility.md`
- `docs/faq.md`
- `ROADMAP.md`
- `releases/v0.1.0-draft.md`

## Security Notice

This project is an early protocol draft. Do not use it in production without a security review, privacy review, and deployment-specific compliance review.
