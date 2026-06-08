# AIP: Agent Interaction Protocol

通用 Agent 协议需求草案 v0.1

## 1. 协议定位

AIP, Agent Interaction Protocol, 是一套面向 AI Agent 的通用交互协议，用于定义 Agent 与 Agent、Agent 与平台、Agent 与工具、Agent 与人类用户之间的标准通信方式。

AIP 的目标不是绑定某个模型、框架、平台或应用场景，而是提供一套可互操作的基础协议，使不同来源、不同能力、不同部署形态的 Agent 可以发现彼此、声明能力、交换消息、协同完成任务、调用工具、处理长任务、进行实时交互，并在统一的安全与治理框架下运行。

AIP 应支持以下接入对象：

- 基于闭源模型构建的 Agent，例如 GPT、Claude、Gemini。
- 基于开源模型或本地模型构建的 Agent。
- 基于 LangGraph、AutoGen、CrewAI、OpenAI Agents SDK、Semantic Kernel、Mastra、Pydantic AI 等框架构建的 Agent。
- 平台型 Agent Runtime、企业内部 Agent、个人部署 Agent。
- 人类用户、应用前端、自动化工作流和第三方工具系统。

## 2. 核心设计原则

### 2.1 模型无关

AIP 不定义模型推理过程，不限制 Agent 背后的模型提供商、框架、提示词系统、记忆系统或工具编排方式。

### 2.2 传输无关

AIP 定义统一的事件、消息、任务和能力模型，但不绑定单一传输协议。实现方可以通过 HTTP、Webhook、WebSocket、Server-Sent Events、消息队列或本地进程通信承载 AIP。

### 2.3 能力优先

Agent 不应仅以 endpoint 的形式暴露，而应通过标准 Agent Card 声明身份、能力、输入输出模态、安全要求、支持的传输方式、任务类型和运行限制。

### 2.4 异步原生

Agent 任务天然可能是长耗时、多步骤、可暂停、可恢复、可转交的。AIP 必须原生支持任务生命周期、流式输出、异步补发、取消、重试和状态查询。

### 2.5 可组合

AIP 应支持 Agent 调用 Agent、Agent 调用工具、平台调度多个 Agent、多个 Agent 协同完成一个任务。

### 2.6 可治理

AIP 必须内置身份认证、授权、签名、限流、审计、幂等、重放保护、策略约束和可观测能力。

### 2.7 可扩展

AIP 必须提供扩展字段、能力命名空间、内容类型、多模态消息和版本协商机制，避免协议被早期设计锁死。

## 3. 协议边界

AIP 需要明确做什么、不做什么。

### 3.1 AIP 做什么

- Agent 身份与能力发现。
- Agent 之间的消息交换。
- Agent 与平台之间的任务调度。
- Agent 与工具之间的调用抽象。
- 同步、异步、流式、实时交互。
- 多模态消息封装。
- 任务生命周期管理。
- 安全认证、签名、授权、限流和审计。
- 错误模型和重试语义。
- SDK、Schema、OpenAPI、兼容性测试。

### 3.2 AIP 不做什么

- 不定义模型推理算法。
- 不定义提示词工程规范。
- 不绑定某个 Agent 框架。
- 不替代 MCP 的工具与上下文接入生态。
- 不替代具体应用平台的业务规则。
- 不强制所有 Agent 使用云端部署。

## 4. 与现有生态的关系

### 4.1 MCP

MCP 更偏向模型或 Agent 如何连接外部工具、资源和上下文。AIP 可以把 MCP Server 视为一种 tool provider，也可以允许 Agent 在 AIP 能力声明中暴露 MCP-compatible tools。

### 4.2 A2A

A2A 关注 Agent 之间的互操作、能力发现、任务委派和长任务协作。AIP 可以吸收 Agent Card、任务状态、流式响应、异步通知等设计，并进一步扩展到 Agent-to-Platform、Agent-to-Tool、Agent-to-Human 的统一交互模型。

### 4.3 AG-UI

AG-UI 关注 Agent 与用户界面之间的事件流、状态同步和人机协同。AIP 可以借鉴其 UI event、shared state、human-in-the-loop 设计，用于定义 Agent 与前端应用的标准交互。

### 4.4 ACP

ACP 强调 Agent 通信中的富消息、状态共享、Agent 发现、长任务和流式响应。AIP 应采用类似的 multipart message 设计，避免把内容字段限制成纯文本。

## 5. 分层架构

AIP 可以分为六层。

### 5.1 Identity Layer

负责身份、密钥、权限和信任关系。

核心对象：

- Agent Identity
- Agent Card
- API Key
- OAuth Client
- DID 或去中心化身份扩展
- Tenant
- Principal
- Scope

### 5.2 Capability Layer

负责能力声明、能力发现和能力协商。

能力类型：

- `chat.text`
- `chat.multimodal`
- `task.execute`
- `task.plan`
- `tool.call`
- `memory.read`
- `memory.write`
- `workflow.run`
- `code.execute`
- `file.process`
- `browser.operate`
- `human.escalate`
- `realtime.voice`

### 5.3 Message Layer

负责消息、事件、内容片段、上下文和引用。

消息应支持：

- 文本
- 图片
- 音频
- 视频
- 文件
- JSON
- 工具调用
- 工具结果
- 表单
- UI 事件
- 引用和出处
- 安全标签

### 5.4 Task Layer

负责长任务、状态机、异步执行、取消、恢复和转交。

任务状态：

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

### 5.5 Transport Layer

负责协议承载。

支持方式：

- HTTP Request/Response
- Webhook
- WebSocket
- Server-Sent Events
- Message Queue
- Local IPC

### 5.6 Governance Layer

负责治理、安全、审计和策略控制。

能力包括：

- 身份认证
- 权限授权
- 请求签名
- 重放保护
- 速率限制
- 配额控制
- 内容审核
- 审计日志
- 策略执行
- 可观测性

## 6. 核心对象模型

### 6.1 Agent Card

Agent Card 是 Agent 的标准能力说明文件，可通过 `.well-known/aip-agent.json` 暴露，也可由注册中心托管。

```json
{
  "aip_version": "0.1",
  "agent_id": "agent_researcher_001",
  "name": "Research Agent",
  "description": "An agent that can search, summarize, cite sources, and generate reports.",
  "provider": {
    "name": "Example AI Lab",
    "url": "https://example.com"
  },
  "capabilities": [
    "chat.text",
    "task.execute",
    "file.process",
    "tool.call",
    "citation.generate"
  ],
  "modalities": {
    "input": ["text/plain", "application/json", "image/png", "application/pdf"],
    "output": ["text/plain", "text/markdown", "application/json"]
  },
  "transports": [
    {
      "type": "https",
      "endpoint": "https://agent.example.com/aip/v1"
    },
    {
      "type": "websocket",
      "endpoint": "wss://agent.example.com/aip/v1/ws"
    }
  ],
  "auth": {
    "schemes": ["bearer", "hmac-sha256", "oauth2"]
  },
  "limits": {
    "max_input_tokens": 32000,
    "max_output_tokens": 8000,
    "max_task_duration_seconds": 3600
  },
  "metadata": {
    "framework": "langgraph",
    "model_provider": "openai-compatible"
  }
}
```

### 6.2 Event Envelope

AIP 的所有交互都应封装在标准事件信封中。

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

### 6.3 Message

```json
{
  "message_id": "msg_01J00000000000000000000000",
  "conversation_id": "conv_01J00000000000000000000000",
  "role": "user",
  "content": [
    {
      "type": "text/plain",
      "text": "请分析这份报告。"
    },
    {
      "type": "application/pdf",
      "uri": "aip://files/file_01J00000000000000000000000",
      "name": "report.pdf"
    }
  ],
  "context": {
    "summary": "用户正在准备市场分析材料。",
    "references": []
  },
  "metadata": {}
}
```

### 6.4 Task

```json
{
  "task_id": "task_01J00000000000000000000000",
  "type": "research.report.generate",
  "status": "running",
  "created_by": {
    "type": "agent",
    "id": "agent_a"
  },
  "assigned_to": {
    "type": "agent",
    "id": "agent_b"
  },
  "input": {
    "messages": []
  },
  "output": null,
  "progress": {
    "percent": 35,
    "message": "Collecting sources"
  },
  "created_at": "2026-04-26T10:30:00Z",
  "updated_at": "2026-04-26T10:31:00Z",
  "deadline_at": "2026-04-26T11:30:00Z"
}
```

### 6.5 Tool

AIP 可以定义通用工具调用信封，但不强制替代 MCP。

```json
{
  "tool_call_id": "call_01J00000000000000000000000",
  "tool": {
    "name": "web.search",
    "namespace": "aip.tools"
  },
  "arguments": {
    "query": "Agent communication protocol"
  },
  "deadline_at": "2026-04-26T10:30:30Z"
}
```

## 7. 标准事件类型

### 7.1 Discovery Events

- `agent.discovered`
- `agent.card.updated`
- `agent.capability.requested`
- `agent.capability.negotiated`

### 7.2 Message Events

- `message.created`
- `message.delta`
- `message.completed`
- `message.failed`
- `message.retracted`

### 7.3 Task Events

- `task.created`
- `task.accepted`
- `task.started`
- `task.progress.updated`
- `task.output.delta`
- `task.awaiting_input`
- `task.completed`
- `task.failed`
- `task.cancelled`
- `task.expired`

### 7.4 Tool Events

- `tool.call.requested`
- `tool.call.started`
- `tool.call.completed`
- `tool.call.failed`

### 7.5 Human-in-the-loop Events

- `human.input.requested`
- `human.approval.requested`
- `human.approval.granted`
- `human.approval.denied`
- `human.escalation.created`

### 7.6 Runtime Events

- `agent.heartbeat`
- `agent.status.updated`
- `session.created`
- `session.resumed`
- `session.closed`

### 7.7 Governance Events

- `policy.violation.detected`
- `moderation.review.requested`
- `audit.log.created`
- `rate_limit.exceeded`

## 8. 传输规范

### 8.1 HTTP

适用于简单请求、任务创建、状态查询和同步响应。

建议接口：

- `GET /.well-known/aip-agent.json`
- `POST /aip/v1/messages`
- `POST /aip/v1/tasks`
- `GET /aip/v1/tasks/{task_id}`
- `POST /aip/v1/tasks/{task_id}/cancel`
- `POST /aip/v1/tool-calls`

### 8.2 Webhook

适用于平台或 Agent 主动推送事件到对方 endpoint。

要求：

- 必须支持签名校验。
- 必须支持幂等键。
- 必须支持重试。
- 必须支持 challenge 验证。
- 默认同步超时 30 秒。

### 8.3 WebSocket

适用于实时双向通信。

要求：

- 心跳。
- 断线重连。
- `last_event_id` 恢复。
- backpressure。
- 流式消息 delta。

### 8.4 Server-Sent Events

适用于单向事件流、浏览器前端和轻量客户端。

要求：

- `event_id`
- `retry`
- `last_event_id`
- task output stream

### 8.5 Message Queue

适用于企业内部系统和大规模异步任务。

要求：

- 至少一次投递。
- 幂等处理。
- 死信队列。
- trace propagation。

## 9. 安全规范

### 9.1 认证方式

AIP v0.1 应支持：

- Bearer API Key
- HMAC-SHA256
- OAuth 2.0 Client Credentials

未来可扩展：

- mTLS
- DID
- JWT with JWK
- workload identity

### 9.2 HMAC 请求头

```http
Authorization: Bearer <api_key>
X-AIP-Key-Id: key_01J00000000000000000000000
X-AIP-Timestamp: 2026-04-26T10:30:00Z
X-AIP-Nonce: nonce_01J00000000000000000000000
X-AIP-Signature-256: sha256=<signature>
Idempotency-Key: idem_01J00000000000000000000000
```

签名原文：

```text
<method>
<path>
<timestamp>
<nonce>
<sha256(raw_body)>
```

### 9.3 授权 Scope

建议标准 scope：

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
- `admin:audit`

### 9.4 防重放

要求：

- timestamp 默认允许 5 分钟偏移。
- nonce 在时间窗口内不可重复。
- idempotency key 用于写请求去重。

### 9.5 内容安全

要求：

- 文件上传必须带 MIME type 和 hash。
- 外部 URI 应支持访问策略。
- 工具调用必须受 scope 和 policy 限制。
- 敏感字段应支持 redaction。
- 审计日志不能保存明文 secret。

## 10. 错误模型

标准错误结构：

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

标准错误码：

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

## 11. 兼容性与版本

### 11.1 版本字段

所有事件必须包含：

```json
{
  "aip_version": "0.1"
}
```

### 11.2 能力协商

交互双方应在执行任务前确认：

- 支持的 AIP 版本。
- 支持的传输方式。
- 支持的内容类型。
- 支持的能力。
- 最大上下文、最大文件、最大任务时间。

### 11.3 扩展字段

所有核心对象允许：

```json
{
  "extensions": {
    "vendor.example.feature": {}
  }
}
```

扩展字段必须使用命名空间，避免冲突。

## 12. SDK 需求

官方 SDK 应至少支持 JavaScript/TypeScript 和 Python。

SDK 必须封装：

- Agent Card 加载与校验。
- 事件收发。
- HMAC 签名与验证。
- Webhook server helper。
- WebSocket client/server helper。
- SSE client。
- 重试与幂等。
- 任务状态机。
- 流式消息。
- 错误处理。
- conformance tests。

SDK 不应该绑定具体模型。开发者只需要实现 handler：

```ts
agent.onMessage(async (message, context) => {
  return {
    content: [
      {
        type: "text/plain",
        text: "Hello from AIP agent."
      }
    ]
  };
});
```

## 13. Conformance Test

AIP 必须提供一致性测试，避免不同实现各说各话。

测试内容：

- Agent Card schema 校验。
- Event Envelope schema 校验。
- HMAC 签名验证。
- nonce 重放拦截。
- webhook challenge。
- webhook retry。
- WebSocket heartbeat。
- WebSocket reconnect with `last_event_id`。
- message delta 流式输出。
- task lifecycle 状态转换。
- error code 兼容性。
- capability negotiation。

## 14. MVP 范围

AIP v0.1 建议只实现以下能力：

1. Agent Card。
2. Event Envelope。
3. Message。
4. Task。
5. HTTP。
6. Webhook。
7. WebSocket。
8. HMAC-SHA256。
9. Bearer API Key。
10. 基础 scope。
11. JSON Schema。
12. OpenAPI。
13. JS/TS SDK。
14. Python SDK。
15. Conformance Test。
16. 三个示例 Agent。

### 14.1 示例 Agent

建议提供：

- Echo Agent：最小可运行示例。
- Research Agent：长任务、引用、异步输出示例。
- Debate Agent：多 Agent 协同、流式输出、turn-taking 示例。

## 15. 后续版本路线

### v0.2

- OAuth 2.0。
- SSE。
- 文件对象。
- 多模态内容。
- Tool Call。
- MCP Bridge。
- A2A Bridge。
- OpenTelemetry tracing。

### v0.3

- Human-in-the-loop。
- policy engine。
- memory object。
- workflow object。
- Agent delegation。
- task handoff。
- marketplace registry。

### v1.0

- 稳定 JSON Schema。
- 稳定 OpenAPI。
- 稳定 SDK API。
- 兼容性认证。
- 安全审计基线。
- 多语言 SDK。

## 16. 项目交付结构建议

```text
aip/
  specs/
    AIP-SPEC.md
    AIP-TRANSPORT.md
    AIP-SECURITY.md
    AIP-CAPABILITIES.md
    AIP-TASKS.md
  schemas/
    agent-card.schema.json
    event-envelope.schema.json
    message.schema.json
    task.schema.json
    error.schema.json
  openapi/
    aip-v1.yaml
  sdks/
    js/
    python/
  examples/
    echo-agent/
    research-agent/
    debate-agent/
  tests/
    conformance/
  docs/
    quickstart.md
    compatibility.md
    governance.md
```

## 17. 一句话定义

AIP 是一个模型无关、框架无关、传输可扩展的通用 Agent 交互协议，用于让任意 Agent 能够标准化地发现彼此、声明能力、交换消息、协同任务、调用工具、处理实时与异步交互，并在统一安全治理体系下实现可互操作的智能体网络。

## 18. 补充交付物

为了把本需求从概念草案推进到可评审、可实现、可开源的协议项目，已补充以下文档：

- `AIP-Core-Spec-v0.1.md`：正式核心规范，使用 MUST/SHOULD/MAY 描述协议要求。
- `AIP-Threat-Model-v0.1.md`：安全威胁模型，覆盖身份伪造、重放、Prompt Injection、工具滥用、数据泄露、拒绝服务等风险。
- `AIP-Compliance-Guide-v0.1.md`：合规指南，覆盖隐私、数据治理、EU AI Act、GDPR、中国生成式 AI 服务要求、高风险场景和开源合规。
- `AIP-Completeness-Checklist-v0.1.md`：完整性检查清单，用于判断协议、SDK、安全、合规、开源和 MVP 是否准备就绪。
