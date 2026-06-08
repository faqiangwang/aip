# Production Readiness

AIP v0.1 is a draft protocol and this repository is not production-certified. The production-oriented Node.js reference server is intended to show the minimum shape of a deployable AIP endpoint, not to replace an organization-specific security, privacy, and reliability review.

## Current Implementation Status

Implemented in `reference/node-server`:

- Public health and readiness endpoints.
- Public Agent Card discovery at `/.well-known/aip-agent.json`.
- Bearer token authentication for signed AIP routes.
- HMAC-SHA256 request verification.
- Key ID validation through `X-AIP-Key-Id`.
- Timestamp skew validation.
- nonce replay protection.
- Per-remote/key rate limiting.
- `Idempotency-Key` enforcement and persistent idempotent response replay for signed POST routes.
- Maximum request body size enforcement.
- Strict `application/json` requirement for signed JSON writes.
- AIP JSON Schema validation through the zero-dependency SDK schema validator.
- Message reply endpoint.
- Task create, signed task read, and task cancel endpoints.
- JSON file task persistence.
- Append-only JSON Lines audit log.
- Server request/header/keep-alive timeouts.
- Graceful shutdown with timeout.
- Dockerfile and Compose deployment example.
- Automated smoke test for the production-oriented reference server.

## Not Production-Certified

Before using AIP in a real product, replace or harden these areas:

- Replace JSON file storage with a transactional database.
- Move nonce replay storage to Redis, database, or another shared low-latency store when running more than one replica.
- Move idempotency records to a transactional database or shared cache when running more than one replica.
- Move rate limiting to an edge gateway, reverse proxy, or shared store when running more than one replica.
- Store secrets in a real secret manager.
- Terminate TLS at a trusted reverse proxy or platform load balancer.
- Add structured logs and metrics export for the target observability stack.
- Add tenant isolation and per-tenant key management if the deployment is multi-tenant.
- Add privacy review, data retention policy, deletion workflow, and audit access control.
- Add independent security review and threat-model review.
- Add legal/compliance review for the target jurisdiction and product category.

## Required Production Environment

`NODE_ENV=production` requires:

```text
AIP_API_KEY
AIP_KEY_ID
AIP_SECRET
```

Production mode rejects development/demo credentials. `AIP_SECRET` must be at least 32 characters.

Recommended runtime configuration:

```text
NODE_ENV=production
HOST=0.0.0.0
PORT=8791
DATA_DIR=/var/lib/aip-reference-node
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

## Verification

Run the full local verification suite:

```sh
npm run check
```

Equivalent commands without npm:

```sh
node tests/conformance/run-node-tests.mjs
python3 tests/conformance/run_python_tests.py
node tests/conformance/import-smoke.mjs
python3 tests/conformance/import_smoke.py
node tests/conformance/reference-node-server-smoke.mjs
node tests/conformance/check-artifacts.mjs
node tests/conformance/check-release.mjs
```

Run the production-oriented reference server manually:

```sh
node reference/node-server/src/server.mjs
```

Then in another terminal:

```sh
node reference/node-server/smoke-client.mjs
```

## Deployment Gate

Do not mark a deployment production-ready until these items are complete:

- TLS is enabled at the edge.
- Secrets are loaded from a secret manager and rotated regularly.
- Data storage is durable and backed up.
- Audit logs are immutable or exported to a protected log sink.
- Rate limits are enforced consistently across all replicas.
- Nonce replay protection is shared across all replicas.
- Idempotency records are shared consistently across all replicas.
- CI runs conformance and smoke tests on every change.
- Dependency, container, and secret scans are enabled.
- Operators have documented incident response and rollback steps.
- Legal, privacy, and security reviews are complete for the actual product.
