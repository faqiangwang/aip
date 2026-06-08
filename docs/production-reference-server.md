# Production-Oriented Node Reference Server

`reference/node-server` is a zero-dependency Node.js implementation of core AIP v0.1 HTTP routes. It is designed as a stronger reference implementation than the minimal example server in `examples/reference-server`.

It is not production-certified. Treat it as a reference baseline that must be reviewed and adapted before real deployment.

## Architecture

```mermaid
flowchart LR
  Client["AIP client or platform"] --> HTTP["Node HTTP server"]
  HTTP --> Auth["Bearer + HMAC verification"]
  Auth --> Limit["Rate limit + nonce replay cache"]
  Limit --> Schema["AIP schema validation"]
  Schema --> Router["Message and task handlers"]
  Router --> Tasks["JSON task store"]
  Router --> Audit["JSONL audit log"]
```

## Routes

```text
GET  /healthz
GET  /readyz
GET  /.well-known/aip-agent.json
POST /aip/v1/events
POST /aip/v1/messages
POST /aip/v1/tasks
GET  /aip/v1/tasks/{task_id}
POST /aip/v1/tasks/{task_id}/cancel
```

Public routes:

- `GET /healthz`
- `GET /readyz`
- `GET /.well-known/aip-agent.json`

Signed routes:

- `POST /aip/v1/events`
- `POST /aip/v1/messages`
- `POST /aip/v1/tasks`
- `GET /aip/v1/tasks/{task_id}`
- `POST /aip/v1/tasks/{task_id}/cancel`

## Security Controls

The server enforces:

- `Authorization: Bearer <api_key>`
- `X-AIP-Key-Id`
- `X-AIP-Timestamp`
- `X-AIP-Nonce`
- `X-AIP-Signature-256`
- timestamp freshness window
- nonce replay prevention
- `Idempotency-Key` enforcement and replay for signed POST routes
- per-remote/key rate limit
- request body size limit
- `application/json` on signed JSON write routes
- AIP JSON Schema validation

Signature base string:

```text
<method>
<path-with-query>
<timestamp>
<nonce>
<sha256(raw_body)>
```

## Local Run

Development defaults:

```text
AIP_API_KEY=dev_api_key
AIP_KEY_ID=dev_key
AIP_SECRET=dev_secret
HOST=127.0.0.1
PORT=8791
DATA_DIR=data/reference-node-server
```

Start the server:

```sh
node reference/node-server/src/server.mjs
```

Run the smoke client in another terminal:

```sh
node reference/node-server/smoke-client.mjs
```

Run the automated smoke test:

```sh
node tests/conformance/reference-node-server-smoke.mjs
```

## Docker Run

Generate local test credentials:

```sh
export AIP_API_KEY="local_api_key_$(openssl rand -hex 16)"
export AIP_KEY_ID="local_key"
export AIP_SECRET="$(openssl rand -hex 32)"
```

Build and run:

```sh
docker compose up --build
```

Then run the smoke client against the container:

```sh
AIP_BASE_URL=http://127.0.0.1:8791 \
AIP_API_KEY="$AIP_API_KEY" \
AIP_KEY_ID="$AIP_KEY_ID" \
AIP_SECRET="$AIP_SECRET" \
node reference/node-server/smoke-client.mjs
```

## Data Files

Default development data path:

```text
data/reference-node-server/
```

Files:

- `tasks.json`: current task state.
- `idempotency.json`: signed POST idempotency records and replayed responses.
- `audit.log`: append-only JSON Lines audit events.

These files are useful for a reference implementation, but a real deployment should use a transactional database and protected audit log sink.

## Configuration

```text
NODE_ENV=production
HOST=0.0.0.0
PORT=8791
DATA_DIR=/var/lib/aip-reference-node
AIP_API_KEY=<secret>
AIP_KEY_ID=<key id>
AIP_SECRET=<at least 32 chars>
MAX_BODY_BYTES=1048576
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX=60
NONCE_TTL_SECONDS=300
SIGNATURE_WINDOW_SECONDS=300
REQUEST_TIMEOUT_MS=30000
HEADERS_TIMEOUT_MS=35000
KEEP_ALIVE_TIMEOUT_MS=5000
SHUTDOWN_TIMEOUT_MS=10000
```

`NODE_ENV=production` rejects missing credentials, demo credentials, and HMAC secrets shorter than 32 characters.

## Production Adaptation Points

For a real multi-replica deployment:

- Replace file task storage with PostgreSQL, MySQL, DynamoDB, or another durable store.
- Replace in-memory nonce storage with Redis or another shared store.
- Replace in-process rate limiting with gateway or shared-store rate limiting.
- Add TLS at the load balancer or reverse proxy.
- Export logs and metrics to the production observability system.
- Add tenant-aware key management.
- Add deletion, retention, privacy, and compliance workflows.
