# AIP Core Specification v0.1

Agent Interaction Protocol Core Specification

Status: Draft

This document defines the normative core of AIP. The keywords MUST, MUST NOT, REQUIRED, SHOULD, SHOULD NOT, RECOMMENDED, MAY, and OPTIONAL are to be interpreted as described in RFC 2119.

## 1. Scope

AIP is a model-neutral, framework-neutral, transport-extensible protocol for interoperable interaction between agents, platforms, tools, runtimes, and human participants.

AIP defines:

- Identity and capability discovery.
- Event envelopes.
- Message exchange.
- Task lifecycle.
- Tool call envelope.
- Transport requirements.
- Security requirements.
- Error model.
- Version negotiation.
- Conformance requirements.

AIP does not define:

- Model inference behavior.
- Prompt templates.
- Memory implementation.
- Specific tool implementation.
- Business rules of an application platform.
- Legal responsibility allocation for a deployment.

## 2. Terms

Agent: A software actor that can receive input, reason or process using one or more models or workflows, and produce output or actions.

Runtime: The execution environment that hosts one or more agents.

Platform: A system that routes messages, manages identity, enforces policy, stores state, or coordinates agents.

Tool: An external capability that can be invoked by an agent or runtime.

Principal: An authenticated actor, including an agent, runtime, user, service account, or platform.

Agent Card: A machine-readable metadata document describing an agent identity, endpoints, capabilities, modalities, limits, and security requirements.

Capability: A named function or behavior that an agent declares and can negotiate.

Message: A communication object exchanged between principals.

Task: A stateful unit of work that may run synchronously, asynchronously, or in a streaming mode.

Event: A typed notification wrapped in an AIP Event Envelope.

Conversation: A logical sequence of related messages.

Session: A transport or runtime-bound interaction context.

Tenant: An isolation boundary for identity, data, policy, and billing.

## 3. Compatibility Model

Each implementation MUST declare an `aip_version`.

AIP v0.1 implementations MUST support:

- Agent Card.
- Event Envelope.
- Message object.
- Task object.
- Standard Error object.
- HTTP transport.
- HMAC-SHA256 request signing.
- Bearer API key authentication.
- Idempotency key for write operations.

AIP v0.1 implementations SHOULD support:

- Webhook transport.
- WebSocket transport.
- Streaming message deltas.
- JSON Schema validation.
- OpenAPI description.
- Conformance test suite.

AIP v0.1 implementations MAY support:

- Server-Sent Events.
- Message queue transport.
- OAuth 2.0 client credentials.
- MCP bridge.
- A2A bridge.

## 4. Agent Card

An agent that wants to be discoverable MUST expose or register an Agent Card.

The Agent Card SHOULD be available at:

```text
GET /.well-known/aip-agent.json
```

Minimal Agent Card:

```json
{
  "aip_version": "0.1",
  "agent_id": "agent_example",
  "name": "Example Agent",
  "description": "A general-purpose AIP-compatible agent.",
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

Agent Card requirements:

- `agent_id` MUST be globally unique within the trust domain.
- `aip_version` MUST be present.
- `capabilities` MUST be an array of strings.
- `modalities.input` and `modalities.output` MUST be declared.
- Each transport endpoint MUST use HTTPS or WSS in production.
- Secrets MUST NOT appear in Agent Card.
- Vendor-specific fields MUST be placed under `extensions`.

## 5. Capability Naming

Capability names SHOULD use dotted lowercase namespaces.

Examples:

- `chat.text`
- `chat.multimodal`
- `task.execute`
- `task.plan`
- `tool.call`
- `file.process`
- `memory.read`
- `memory.write`
- `human.approval.request`
- `realtime.voice`

Vendor-specific capability names MUST use a vendor namespace:

```text
vendor.example.custom_capability
```

## 6. Event Envelope

All AIP events MUST use the Event Envelope.

```json
{
  "aip_version": "0.1",
  "type": "message.created",
  "event_id": "evt_01J00000000000000000000000",
  "trace_id": "trace_01J00000000000000000000000",
  "correlation_id": "corr_01J00000000000000000000000",
  "idempotency_key": "idem_01J00000000000000000000000",
  "source": {
    "type": "agent",
    "id": "agent_a"
  },
  "target": {
    "type": "agent",
    "id": "agent_b"
  },
  "created_at": "2026-04-26T10:30:00Z",
  "payload": {}
}
```

Envelope requirements:

- `event_id` MUST be unique.
- `type` MUST be a registered event type or vendor namespaced event type.
- `created_at` MUST be ISO 8601 UTC.
- `source` MUST identify the sending principal.
- `target` SHOULD identify the intended recipient when known.
- `trace_id` SHOULD be propagated across downstream events.
- `idempotency_key` MUST be present on write or action events.
- Unknown fields MUST be ignored unless the implementation is running in strict validation mode.

## 7. Message Object

```json
{
  "message_id": "msg_01J00000000000000000000000",
  "conversation_id": "conv_01J00000000000000000000000",
  "role": "user",
  "content": [
    {
      "type": "text/plain",
      "text": "Summarize this document."
    }
  ],
  "context": {
    "summary": "",
    "references": []
  },
  "metadata": {}
}
```

Message requirements:

- `message_id` MUST be unique.
- `content` MUST be an array.
- Each content part MUST include a MIME-compatible `type`.
- Text parts MUST use `text`.
- File or binary parts SHOULD use `uri`, `hash`, `name`, and `size_bytes`.
- Implementations MUST validate declared content types against negotiated modalities.
- Implementations MUST NOT assume model output is trusted.

Recommended content part types:

- `text/plain`
- `text/markdown`
- `application/json`
- `application/pdf`
- `image/png`
- `image/jpeg`
- `audio/mpeg`
- `audio/wav`
- `video/mp4`
- `application/vnd.aip.tool-call+json`
- `application/vnd.aip.tool-result+json`

## 8. Task Object

```json
{
  "task_id": "task_01J00000000000000000000000",
  "type": "research.report.generate",
  "status": "created",
  "created_by": {
    "type": "agent",
    "id": "agent_a"
  },
  "assigned_to": {
    "type": "agent",
    "id": "agent_b"
  },
  "input": {},
  "output": null,
  "progress": {
    "percent": 0,
    "message": ""
  },
  "created_at": "2026-04-26T10:30:00Z",
  "updated_at": "2026-04-26T10:30:00Z",
  "deadline_at": "2026-04-26T11:30:00Z"
}
```

Task states:

- `created`
- `queued`
- `accepted`
- `running`
- `awaiting_input`
- `streaming`
- `paused`
- `completed`
- `failed`
- `cancelled`
- `expired`

Valid transitions:

| From | To |
|---|---|
| `created` | `queued`, `accepted`, `cancelled`, `expired` |
| `queued` | `accepted`, `running`, `cancelled`, `expired` |
| `accepted` | `running`, `awaiting_input`, `cancelled`, `expired` |
| `running` | `streaming`, `awaiting_input`, `paused`, `completed`, `failed`, `cancelled`, `expired` |
| `streaming` | `running`, `completed`, `failed`, `cancelled`, `expired` |
| `awaiting_input` | `running`, `cancelled`, `expired` |
| `paused` | `running`, `cancelled`, `expired` |
| `completed` | terminal |
| `failed` | terminal |
| `cancelled` | terminal |
| `expired` | terminal |

Task requirements:

- Terminal states MUST NOT transition to another state.
- `updated_at` MUST change when `status` changes.
- `deadline_at` SHOULD be enforced by the assignee or coordinator.
- Long-running tasks SHOULD emit `task.progress.updated`.
- Streaming tasks SHOULD emit `task.output.delta`.
- A task cancellation request SHOULD be best-effort unless the task has already reached a terminal state.

## 9. Tool Call Envelope

AIP MAY carry tool calls directly, but implementations SHOULD also support bridging to dedicated tool protocols such as MCP when appropriate.

```json
{
  "tool_call_id": "call_01J00000000000000000000000",
  "tool": {
    "namespace": "aip.tools",
    "name": "web.search"
  },
  "arguments": {
    "query": "agent communication protocol"
  },
  "deadline_at": "2026-04-26T10:30:30Z"
}
```

Tool call requirements:

- Tool calls MUST be authorized by scope and policy.
- Tool arguments MUST be schema validated before execution.
- Tool outputs MUST be treated as untrusted input.
- Tools with side effects SHOULD require explicit capability declaration.
- High-impact tools SHOULD require human approval or policy approval.

## 10. Standard Events

Required v0.1 events:

- `agent.card.requested`
- `agent.card.updated`
- `message.created`
- `message.completed`
- `message.failed`
- `task.created`
- `task.accepted`
- `task.progress.updated`
- `task.output.delta`
- `task.completed`
- `task.failed`
- `task.cancelled`
- `agent.heartbeat`
- `error`

Recommended v0.1 events:

- `agent.capability.negotiated`
- `message.delta`
- `tool.call.requested`
- `tool.call.completed`
- `tool.call.failed`
- `human.approval.requested`
- `human.approval.granted`
- `human.approval.denied`
- `rate_limit.exceeded`
- `policy.violation.detected`

## 11. HTTP Transport

Required endpoints for HTTP-compatible implementations:

```text
GET  /.well-known/aip-agent.json
POST /aip/v1/messages
POST /aip/v1/tasks
GET  /aip/v1/tasks/{task_id}
POST /aip/v1/tasks/{task_id}/cancel
```

Recommended endpoints:

```text
POST /aip/v1/events
POST /aip/v1/tool-calls
GET  /aip/v1/capabilities
POST /aip/v1/capabilities/negotiate
```

HTTP requirements:

- Production endpoints MUST use TLS.
- State-changing endpoints MUST require authentication.
- State-changing endpoints MUST require `Idempotency-Key`.
- Sensitive read endpoints such as task status SHOULD require authentication and signed headers.
- Implementations MUST return structured errors.
- Implementations SHOULD return `429` for rate limit violations.
- Implementations SHOULD support request timeouts and deadline propagation.

## 12. Webhook Transport

Webhook implementations MUST support:

- HTTPS.
- HMAC signature verification.
- Timestamp validation.
- Nonce replay protection.
- Idempotency.
- Retry with exponential backoff.
- Challenge verification during endpoint setup.

Webhook implementations SHOULD:

- Treat `2xx` as successful delivery.
- Treat `429` and `5xx` as retryable.
- Treat `400`, `401`, `403`, and `404` as non-retryable unless configured otherwise.
- Include `event_id` in retry attempts.
- Stop retrying after a configured maximum attempt count or TTL.

## 13. WebSocket Transport

WebSocket implementations MUST support:

- WSS in production.
- Authentication during connection establishment.
- Heartbeat.
- Structured AIP Event Envelope frames.

WebSocket implementations SHOULD support:

- `last_event_id` resume.
- Backpressure.
- Reconnection.
- Message delta streaming.
- Session close reason.

## 14. Delivery Semantics

AIP v0.1 delivery semantics are:

- HTTP request/response: single request with explicit response.
- Webhook: at-least-once delivery.
- WebSocket: ordered within one connection, not guaranteed across reconnects unless resume is implemented.
- Message queue: at-least-once delivery unless an implementation explicitly provides stronger guarantees.

Because AIP commonly uses at-least-once delivery, receivers MUST implement idempotency for write and action events.

Exactly-once delivery MUST NOT be assumed.

## 15. Security

Required authentication:

- Bearer API Key.
- HMAC-SHA256 request signing.

Recommended authentication:

- OAuth 2.0 Client Credentials for enterprise integrations.
- mTLS for high-trust service-to-service deployments.

Required request headers for signed HTTP and Webhook requests:

```http
Authorization: Bearer <api_key>
X-AIP-Key-Id: key_01J00000000000000000000000
X-AIP-Timestamp: 2026-04-26T10:30:00Z
X-AIP-Nonce: nonce_01J00000000000000000000000
X-AIP-Signature-256: sha256=<signature>
Idempotency-Key: idem_01J00000000000000000000000
```

Signature base string:

```text
<method>
<path>
<timestamp>
<nonce>
<sha256(raw_body)>
```

Security requirements:

- Secrets MUST NOT be logged.
- Signatures MUST be compared using constant-time comparison.
- Timestamps SHOULD be rejected if outside a 5-minute window.
- Nonces MUST NOT be accepted more than once within the replay window.
- API keys SHOULD be scoped.
- API keys SHOULD support rotation.
- Tool execution MUST be isolated from protocol parsing.

## 16. Standard Scopes

Recommended scopes:

- `agent:read`
- `agent:write`
- `message:read`
- `message:write`
- `task:read`
- `task:write`
- `tool:call`
- `file:read`
- `file:write`
- `human:request`
- `audit:read`
- `admin:policy`

Resource-level authorization SHOULD be enforced in addition to scopes.

## 17. Error Object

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

Standard error codes:

- `invalid_request`
- `invalid_payload`
- `invalid_signature`
- `unauthorized`
- `permission_denied`
- `not_found`
- `conflict`
- `rate_limit_exceeded`
- `quota_exceeded`
- `unsupported_capability`
- `unsupported_modality`
- `task_timeout`
- `task_cancelled`
- `agent_unavailable`
- `tool_call_failed`
- `policy_violation`
- `internal_error`

## 18. Observability

AIP implementations SHOULD support:

- `trace_id`
- `correlation_id`
- structured audit logs
- metrics for latency, error rate, retry count, token usage, task duration, and tool calls
- distributed tracing propagation

Audit logs SHOULD include:

- principal
- source
- target
- action
- resource
- result
- timestamp
- policy decision
- trace id

Audit logs MUST NOT include raw secrets.

## 19. Privacy

AIP implementations that process personal data SHOULD support:

- data minimization
- purpose limitation
- retention policy
- deletion requests
- export requests
- redaction
- consent or lawful basis tracking where required
- tenant isolation

Sensitive content SHOULD be tagged using metadata:

```json
{
  "metadata": {
    "sensitivity": "personal_data",
    "retention_policy": "30d"
  }
}
```

## 20. Conformance

A conforming AIP v0.1 implementation MUST pass tests for:

- Agent Card schema.
- Event Envelope schema.
- Message schema.
- Task schema.
- Error schema.
- HMAC verification.
- timestamp validation.
- nonce replay rejection.
- idempotency handling.
- task state transitions.
- standard error responses.

Implementations SHOULD publish a conformance report.
