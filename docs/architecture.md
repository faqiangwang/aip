# Architecture

AIP is organized as layered protocol components.

## Layers

```mermaid
flowchart TD
  Identity["Identity Layer\nAgent identity, keys, scopes"]
  Capability["Capability Layer\nAgent Card, capabilities, modalities"]
  Message["Message Layer\nEvent Envelope, Message, content parts"]
  Task["Task Layer\nTask lifecycle, progress, async results"]
  Transport["Transport Layer\nHTTP, Webhook, WebSocket, SSE, Queue"]
  Governance["Governance Layer\nsecurity, policy, audit, compliance hooks"]

  Identity --> Capability
  Capability --> Message
  Message --> Task
  Task --> Transport
  Governance --> Identity
  Governance --> Capability
  Governance --> Message
  Governance --> Task
  Governance --> Transport
```

## Core Flow

```mermaid
sequenceDiagram
  participant Client
  participant Platform
  participant Agent

  Client->>Platform: Create message or task
  Platform->>Agent: AIP Event Envelope
  Agent->>Agent: Validate signature and payload
  Agent->>Agent: Run model, workflow, or tool orchestration
  Agent->>Platform: Message reply or task update
  Platform->>Client: Result, stream, or async status
```

## Reference Servers

The minimal reference server in `examples/reference-server` demonstrates:

- Agent Card discovery
- signed HTTP request verification
- message handling
- task creation
- task status lookup
- task cancellation

It is intentionally minimal and in-memory.

The production-oriented reference server in `reference/node-server` adds:

- signed task reads
- idempotent replay for signed POST routes
- file-backed task state
- append-only audit logs
- request size limits
- stricter JSON request handling
- server timeouts
- graceful shutdown
- Docker deployment files

It is a stronger implementation baseline, but it is still not production-certified.

## Security Boundary

AIP separates protocol handling from model/tool execution.

Protocol handling should:

- authenticate
- verify signatures
- reject replay
- validate schema
- enforce authorization
- emit audit logs

Model/tool execution should:

- treat all inputs as untrusted
- validate tool arguments
- apply policy
- restrict secrets
- require approval for high-impact actions
