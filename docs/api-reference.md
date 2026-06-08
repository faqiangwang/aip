# API Reference

AIP v0.1 HTTP API draft.

## Authentication

Signed endpoints use:

```http
Authorization: Bearer <api_key>
X-AIP-Key-Id: <key_id>
X-AIP-Timestamp: <iso8601>
X-AIP-Nonce: <nonce>
X-AIP-Signature-256: sha256=<signature>
```

Signed POST endpoints also require:

```http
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

## GET /.well-known/aip-agent.json

Returns the Agent Card.

Response:

```json
{
  "aip_version": "0.1",
  "agent_id": "agent_example",
  "name": "Example Agent",
  "capabilities": ["chat.text"],
  "modalities": {
    "input": ["text/plain"],
    "output": ["text/plain"]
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

## POST /aip/v1/events

Accepts an Event Envelope.

Request schema:

```text
schemas/event-envelope.schema.json
```

Responses:

- `200`: synchronous result
- `202`: event accepted
- `400`: invalid payload
- `401`: invalid authentication or signature

## POST /aip/v1/messages

Accepts a Message object.

Request schema:

```text
schemas/message.schema.json
```

Responses:

- `200`: message reply
- `202`: message accepted asynchronously
- `400`: invalid payload
- `401`: invalid authentication or signature

## POST /aip/v1/tasks

Creates or accepts a Task.

Request schema:

```text
schemas/task.schema.json
```

Responses:

- `202`: task accepted
- `400`: invalid payload
- `401`: invalid authentication or signature

## GET /aip/v1/tasks/{task_id}

Returns task status. This endpoint is signed because task state can contain sensitive workflow metadata.

Responses:

- `200`: task
- `401`: invalid authentication or signature
- `404`: task not found

## POST /aip/v1/tasks/{task_id}/cancel

Requests task cancellation.

Responses:

- `202`: cancellation accepted
- `401`: invalid authentication or signature
- `404`: task not found
- `409`: task cannot transition to cancelled

## Error Response

```json
{
  "error": {
    "code": "invalid_signature",
    "message": "The request signature is invalid.",
    "details": {},
    "retryable": false
  }
}
```
