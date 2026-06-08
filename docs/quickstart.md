# AIP Quickstart

This guide runs the local draft implementation.

## Requirements

- Node.js 20 or newer.
- Python 3.9 or newer.

## Run Tests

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

- JavaScript conformance: 16 passed.
- Python conformance: 11 passed.
- JavaScript import smoke: 17 passed.
- Python import smoke: 16 passed.
- Production-oriented reference server smoke: 11 passed.
- Artifact checks: 6 passed.
- Release checks: 3 passed.

## Run Echo Agent

JavaScript:

```sh
node examples/echo-agent/echo.mjs
```

Python:

```sh
python3 examples/echo-agent/echo.py
```

## Run Research Agent

```sh
node examples/research-agent/research.mjs
python3 examples/research-agent/research.py
```

## Run Realtime Frame Demo

```sh
node examples/realtime-agent/frame-demo.mjs
```

## Run Multi-Language Demos

```sh
node examples/multi-language/javascript/aip_client.mjs
python3 examples/multi-language/python/aip_client.py
ruby examples/multi-language/ruby/aip_client.rb
```

## Run Reference Server

Start the server:

```sh
node examples/reference-server/server.mjs
```

Run the smoke client in another terminal:

```sh
node examples/reference-server/smoke-client.mjs
```

## Run Production-Oriented Node Reference Server

Start the server:

```sh
node reference/node-server/src/server.mjs
```

Run the signed smoke client in another terminal:

```sh
node reference/node-server/smoke-client.mjs
```

Run the automated smoke test:

```sh
node tests/conformance/reference-node-server-smoke.mjs
```

Run with Docker Compose:

```sh
export AIP_API_KEY="local_api_key_$(openssl rand -hex 16)"
export AIP_KEY_ID="local_key"
export AIP_SECRET="$(openssl rand -hex 32)"
docker compose up --build
```

## Run Webhook Example

Start the JavaScript webhook server:

```sh
node examples/webhook-agent/server.mjs
```

Send a signed message:

```sh
node examples/webhook-agent/send-signed-message.mjs
```
