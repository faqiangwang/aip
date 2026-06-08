# Realtime Transports

AIP supports WebSocket and SSE for realtime use cases.

The current repository includes the transport specification but does not ship a WebSocket server example yet because the reference implementation is intentionally dependency-light.

## WebSocket Frame

Each WebSocket text frame should be an AIP Event Envelope.

```json
{
  "aip_version": "0.1",
  "type": "message.created",
  "event_id": "evt_01J00000000000000000000000",
  "source": {
    "type": "user",
    "id": "user_example"
  },
  "target": {
    "type": "agent",
    "id": "agent_example"
  },
  "created_at": "2026-04-26T10:30:00Z",
  "payload": {
    "message_id": "msg_01J00000000000000000000000",
    "role": "user",
    "content": [
      {
        "type": "text/plain",
        "text": "Hello realtime agent"
      }
    ]
  }
}
```

## Heartbeat

Use `agent.heartbeat` every 20 seconds.

## Resume

Reconnect with `last_event_id` when available.

```text
wss://platform.example.com/aip/v1/ws?agent_id=agent_example&last_event_id=evt_01J
```

## SSE

SSE is suitable for browser-friendly one-way event streams.

```text
GET /aip/v1/events/stream
```

Use `Last-Event-ID` to resume when possible.

