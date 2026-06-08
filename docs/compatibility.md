# Compatibility

AIP v0.1 compatibility is based on declared protocol version, transport support, capabilities, modalities, and conformance results.

## Required v0.1 Objects

| Object | Status |
|---|---|
| Agent Card | Required |
| Event Envelope | Required |
| Message | Required |
| Task | Required for task-capable implementations |
| Error | Required |

## Transport Support

| Transport | v0.1 Status | Reference Support |
|---|---|---|
| HTTP | Required | Yes |
| Webhook | Recommended | Yes |
| WebSocket | Draft | Frame utilities only |
| SSE | Draft | Spec only |
| Message Queue | Draft | Spec only |

## SDK Support

| SDK | Status | Notes |
|---|---|---|
| JavaScript | Prototype | Node.js 20+ |
| Python | Prototype | Python 3.9+ |

## Framework Compatibility

AIP does not require a specific agent framework.

Expected compatibility:

| Framework / Runtime | Expected Path |
|---|---|
| LangGraph | Wrap graph invocation in AIP message/task handlers |
| AutoGen | Expose agent messages through AIP Event Envelope |
| CrewAI | Map crew tasks to AIP Task |
| OpenAI Agents SDK | Map sessions, handoffs, and tracing metadata to AIP |
| Semantic Kernel | Map functions and planners to task/tool capabilities |
| Mastra | Map workflows and agents to AIP handlers |
| Pydantic AI | Use schema validation and typed outputs with AIP Message/Task |
| Custom runtime | Implement schemas, signing, handlers, and conformance tests |

## Compatibility Levels

### Level 0: Schema Compatible

Implementation can produce and consume valid AIP JSON objects.

### Level 1: Signed HTTP Compatible

Implementation supports signed HTTP requests and core endpoints.

### Level 2: Task Compatible

Implementation supports AIP Task lifecycle and valid state transitions.

### Level 3: Realtime Compatible

Implementation supports WebSocket or SSE event streaming.

### Level 4: Certified Draft Compatible

Implementation passes the published conformance suite for its declared capabilities.

