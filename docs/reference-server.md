# Minimal Reference Server

The minimal reference server in `examples/reference-server` is a zero-dependency local HTTP implementation of core AIP v0.1 routes. It is designed for quick protocol learning.

For a stronger deployable baseline, use `reference/node-server` and read [Production-Oriented Node Reference Server](production-reference-server.md).

## Routes

```text
GET  /.well-known/aip-agent.json
POST /aip/v1/events
POST /aip/v1/messages
POST /aip/v1/tasks
GET  /aip/v1/tasks/{task_id}
POST /aip/v1/tasks/{task_id}/cancel
```

## Run

Start the server:

```sh
node examples/reference-server/server.mjs
```

Run the smoke client in another terminal:

```sh
node examples/reference-server/smoke-client.mjs
```

## Development Credentials

Defaults:

```text
AIP_API_KEY=dev_api_key
AIP_KEY_ID=dev_key
AIP_SECRET=dev_secret
PORT=8790
```

These defaults are for local development only.

## Behavior

- `POST /aip/v1/events` accepts signed Event Envelopes.
- `POST /aip/v1/messages` accepts signed Message objects and returns an agent reply.
- `POST /aip/v1/tasks` stores a signed Task object in memory.
- `GET /aip/v1/tasks/{task_id}` returns task status.
- `POST /aip/v1/tasks/{task_id}/cancel` transitions the task to `cancelled` when valid.

State is in-memory and resets when the process exits.

## Production-Oriented Alternative

`reference/node-server` adds:

- signed task read routes
- idempotent replay for signed POST routes
- JSON file task persistence
- append-only audit log
- request body limits
- stricter JSON/content-type handling
- server timeouts
- Dockerfile and Compose example
- automated smoke test

Run:

```sh
node reference/node-server/src/server.mjs
node reference/node-server/smoke-client.mjs
```

Automated smoke:

```sh
node tests/conformance/reference-node-server-smoke.mjs
```
