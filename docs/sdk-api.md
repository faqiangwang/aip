# SDK API

Current SDKs are protocol prototypes for AIP v0.1.

## JavaScript

Local source import:

```js
import {
  AIPAgent,
  NonceStore,
  buildWebSocketUrl,
  createHeartbeatEvent,
  createSignedHeaders,
  decodeEventFrame,
  encodeEventFrame,
  verifySignedRequest
} from "../sdks/js/src/index.js";
```

### Signing

```js
const headers = createSignedHeaders({
  apiKey: "api_key",
  keyId: "key_id",
  secret: "secret",
  method: "POST",
  path: "/aip/v1/events",
  rawBody: "{}"
});
```

### Verification

```js
const nonceStore = new NonceStore();

const result = verifySignedRequest({
  method: "POST",
  path: "/aip/v1/events",
  headers,
  rawBody: "{}",
  secret: "secret",
  nonceStore
});
```

### Agent Handler

```js
const agent = new AIPAgent({ agentCard });

agent.onMessage(async (message, ctx) => {
  return ctx.replyText("Hello from AIP.");
});
```

### Realtime Frames

```js
const url = buildWebSocketUrl({
  baseUrl: "wss://platform.example.com/aip/v1/ws",
  agentId: "agent_example",
  lastEventId: "evt_previous"
});

const heartbeat = createHeartbeatEvent({
  agentId: "agent_example",
  eventId: "evt_heartbeat"
});

const frame = encodeEventFrame(heartbeat);
const event = decodeEventFrame(frame);
```

## Python

Local source import:

```python
from aip import (
    AIPAgent,
    NonceStore,
    build_websocket_url,
    create_heartbeat_event,
    create_signed_headers,
    decode_event_frame,
    encode_event_frame,
    verify_signed_request,
)
```

### Signing

```python
headers = create_signed_headers(
    api_key="api_key",
    key_id="key_id",
    secret="secret",
    method="POST",
    path="/aip/v1/events",
    raw_body="{}",
)
```

### Verification

```python
nonce_store = NonceStore()

result = verify_signed_request(
    method="POST",
    path="/aip/v1/events",
    headers=headers,
    raw_body="{}",
    secret="secret",
    nonce_store=nonce_store,
)
```

### Agent Handler

```python
agent = AIPAgent(agent_card=agent_card)

def on_message(message, ctx):
    return ctx["reply_text"]("Hello from AIP.")

agent.on_message(on_message)
```

### Realtime Frames

```python
url = build_websocket_url(
    base_url="wss://platform.example.com/aip/v1/ws",
    agent_id="agent_example",
    last_event_id="evt_previous",
)

heartbeat = create_heartbeat_event(
    agent_id="agent_example",
    event_id="evt_heartbeat",
)

frame = encode_event_frame(heartbeat)
event = decode_event_frame(frame)
```
