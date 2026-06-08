# FAQ

## Is AIP a stable standard?

No. AIP is currently a v0.1 draft.

## Is AIP tied to one model provider?

No. AIP is model-neutral. An implementation can use closed models, open models, local models, or non-LLM workflows.

## Is AIP tied to one framework?

No. AIP is framework-neutral. Agents can be built with LangGraph, AutoGen, CrewAI, OpenAI Agents SDK, Semantic Kernel, Mastra, Pydantic AI, custom runtimes, or other systems.

## Does AIP replace MCP?

No. MCP is mainly useful for connecting models or agents to tools, resources, and context. AIP focuses on interaction between agents, platforms, tools, runtimes, and humans. AIP can carry tool calls and can bridge to MCP.

## Does AIP replace A2A?

No. AIP overlaps with some agent-to-agent use cases, but its scope is broader: Agent-to-Agent, Agent-to-Platform, Agent-to-Tool, Agent-to-Human, and runtime coordination.

## Can AIP be used in production?

The current repository is a draft reference implementation. Production use requires deployment-specific security review, privacy review, compliance review, and operational hardening.

## Does AIP guarantee legal compliance?

No. AIP provides compliance hooks and guidance, but each deployment remains responsible for its legal obligations.

## What is required for a minimal AIP agent?

A minimal AIP agent should provide:

- Agent Card
- Message handling
- signed request verification for server-to-server calls
- structured error responses
- conformance test results

## Why does AIP use HMAC?

HMAC-SHA256 gives a simple server-to-server request signing baseline for webhooks and HTTP integrations. Future versions may add OAuth 2.0, mTLS, JWT/JWK, and decentralized identity profiles.

## Why are WebSocket utilities included but not a full WebSocket server?

The repository currently avoids external dependencies. The frame utilities define how AIP events should be encoded and decoded. A full WebSocket reference server is planned for v0.2.

