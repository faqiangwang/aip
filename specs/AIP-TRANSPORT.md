# AIP Transport Specification v0.1

Status: Draft

This document defines transport-level behavior for AIP v0.1.

## 1. Transport Independence

AIP events use the same Event Envelope regardless of transport.

Supported v0.1 transports:

- HTTP
- Webhook
- WebSocket
- Server-Sent Events
- Message Queue

HTTP and Webhook are required for the current reference implementation. WebSocket and SSE are specified here for interoperability and future examples.

## 2. HTTP

HTTP is used for direct request/response interactions.

Required endpoints:

```text
GET  /.well-known/aip-agent.json
POST /aip/v1/events
POST /aip/v1/messages
POST /aip/v1/tasks
GET  /aip/v1/tasks/{task_id}
POST /aip/v1/tasks/{task_id}/cancel
```

State-changing endpoints MUST require authentication and SHOULD require signed headers. Sensitive read endpoints, including task status reads, SHOULD require authentication and SHOULD use signed headers when they expose workflow metadata.

## 3. Webhook

Webhook is used for at-least-once event delivery.

Webhook requests MUST:

- use HTTPS in production
- include AIP signed request headers
- include `Idempotency-Key`
- use the Event Envelope body

Receivers MUST implement idempotency.

Senders SHOULD retry `429` and `5xx` responses with exponential backoff.

## 4. WebSocket

WebSocket is used for low-latency bidirectional event streams.

Production connections MUST use WSS.

### 4.1 Connection

Client connects:

```text
wss://platform.example.com/aip/v1/ws?agent_id=agent_example&last_event_id=evt_last
```

Authentication MAY use:

- bearer token in an authorization header
- short-lived connection token
- signed connection request

### 4.2 Frame

Each text frame MUST contain one AIP Event Envelope:

```json
{
  "aip_version": "0.1",
  "type": "agent.heartbeat",
  "event_id": "evt_01J00000000000000000000000",
  "source": {
    "type": "agent",
    "id": "agent_example"
  },
  "created_at": "2026-04-26T10:30:00Z",
  "payload": {
    "status": "online"
  }
}
```

### 4.3 Heartbeat

Clients SHOULD send `agent.heartbeat` every 20 seconds.

Servers SHOULD close connections after 60 seconds without heartbeat or traffic.

### 4.4 Resume

Clients SHOULD reconnect with `last_event_id`.

Servers MAY replay missed events if they retain them.

If replay is unavailable, the server SHOULD emit:

```json
{
  "type": "session.resync_required"
}
```

### 4.5 Backpressure

Implementations SHOULD define:

- max frame size
- max pending frames
- slow consumer timeout
- drop or disconnect policy

## 5. Server-Sent Events

SSE is used for one-way event streams from server to client.

Endpoint:

```text
GET /aip/v1/events/stream
```

Each SSE event SHOULD include:

```text
id: evt_01J00000000000000000000000
event: message.delta
data: {"aip_version":"0.1","type":"message.delta","event_id":"evt_01J00000000000000000000000","payload":{}}
```

Clients SHOULD reconnect with `Last-Event-ID`.

## 6. Message Queue

Queue transport is used for enterprise asynchronous workloads.

Queue implementations MUST define:

- topic or queue naming
- authentication
- event envelope serialization
- delivery semantics
- dead letter policy
- idempotency behavior

AIP v0.1 assumes at-least-once queue delivery.
