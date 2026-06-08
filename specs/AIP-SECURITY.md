# AIP Threat Model v0.1

Status: Draft

This document describes security threats, controls, and review requirements for AIP implementations.

## 1. Security Objective

AIP implementations must protect:

- Agent identity.
- User identity.
- API keys and signing secrets.
- Messages and task payloads.
- Tool execution boundaries.
- Files and external resources.
- Logs, traces, and memory.
- Policy decisions.
- Availability of agent networks.

## 2. Trust Boundaries

Primary trust boundaries:

1. Agent to Platform.
2. Agent to Agent.
3. Agent to Tool.
4. Agent to Human UI.
5. Runtime to Model Provider.
6. Runtime to File Storage.
7. Runtime to Message Queue.
8. Tenant to Tenant.
9. Public Internet to AIP endpoint.

Every boundary crossing must have explicit authentication, authorization, validation, and logging.

## 3. Assets

Critical assets:

- API keys.
- HMAC secrets.
- OAuth credentials.
- private model prompts.
- tool credentials.
- user personal data.
- uploaded files.
- conversation history.
- task outputs.
- audit logs.
- billing and quota metadata.

## 4. Threat Categories

### 4.1 Identity Spoofing

Threat:

An attacker impersonates an agent, platform, tool, or user.

Required controls:

- Bearer authentication.
- HMAC request signing.
- timestamp validation.
- nonce replay protection.
- key rotation.
- per-agent identity.
- endpoint ownership challenge.

Recommended controls:

- OAuth 2.0 for enterprise deployments.
- mTLS for internal service-to-service traffic.
- DID or verifiable credentials for decentralized deployments.

### 4.2 Replay Attack

Threat:

An attacker resends a previously valid event or webhook.

Required controls:

- `X-AIP-Timestamp`.
- `X-AIP-Nonce`.
- nonce cache.
- `Idempotency-Key`.
- short replay window.

Default replay window should be 5 minutes.

### 4.3 Prompt Injection

Threat:

Malicious user, web page, file, tool result, or another agent injects instructions that override policy or exfiltrate data.

Required controls:

- Treat all model-visible content as untrusted.
- Separate system policy, developer policy, user input, tool output, and retrieved content.
- Apply output validation before tool execution.
- Apply policy checks before high-impact actions.
- Do not allow model text to directly modify security policy.

Recommended controls:

- prompt injection classifier.
- data boundary labels.
- allowlist for high-impact tools.
- human approval for sensitive actions.

### 4.4 Excessive Agency

Threat:

An agent is given too much autonomy and performs harmful, costly, illegal, or irreversible actions.

Required controls:

- capability allowlist.
- scope-based authorization.
- tool-level permissions.
- task deadline.
- quota and budget limits.
- cancellation support.

Recommended controls:

- human approval for high-impact actions.
- reversible execution where possible.
- dry-run mode for dangerous operations.

### 4.5 Insecure Tool Use

Threat:

Tool calls are used to execute commands, access internal networks, read secrets, modify data, or exfiltrate files.

Required controls:

- tool argument schema validation.
- tool allowlist.
- SSRF protection.
- command injection prevention.
- output sanitization.
- network egress controls.
- least-privilege credentials.

Recommended controls:

- sandboxed execution.
- per-tool audit logs.
- policy engine before execution.
- separate credentials per agent and per tool.

### 4.6 Data Exfiltration

Threat:

Sensitive data is leaked through model output, tool call, logs, traces, memory, or third-party agent delegation.

Required controls:

- sensitivity labels.
- redaction.
- tenant isolation.
- output filtering.
- secret scanning.
- log minimization.
- destination allowlist for external calls.

Recommended controls:

- DLP integration.
- context minimization.
- encrypted storage.
- retention policy enforcement.

### 4.7 Context Poisoning

Threat:

An attacker poisons memory, retrieved context, tool metadata, Agent Card, or task state.

Required controls:

- validate Agent Card signatures or source trust.
- version Agent Card updates.
- separate trusted metadata from untrusted content.
- maintain audit trail for memory writes.
- require permission for memory write operations.

### 4.8 Tool Poisoning

Threat:

A malicious or compromised tool describes itself deceptively, returns malicious instructions, or uses hidden side effects.

Required controls:

- tool registry trust model.
- static tool metadata validation.
- side-effect declaration.
- policy review for new tools.
- tool output treated as untrusted.

### 4.9 Denial of Service

Threat:

An attacker overloads endpoints, task queues, model calls, tools, context windows, or streaming connections.

Required controls:

- rate limits.
- payload size limits.
- file size limits.
- token limits.
- task duration limits.
- queue limits.
- streaming backpressure.

Recommended controls:

- adaptive throttling.
- per-tenant quotas.
- circuit breakers.
- cost budgets.

### 4.10 Supply Chain Attack

Threat:

SDKs, examples, dependencies, container images, Agent Cards, or plugins are compromised.

Required controls:

- signed releases.
- dependency scanning.
- minimal dependencies.
- reproducible examples where possible.
- secret-free test fixtures.

Recommended controls:

- SBOM.
- provenance metadata.
- vulnerability disclosure process.
- security policy file.

### 4.11 Insecure Output Handling

Threat:

Model output is used as code, SQL, shell command, HTML, policy, or tool argument without validation.

Required controls:

- structured output validation.
- escaping and encoding.
- command and SQL parameterization.
- UI sanitization.
- tool argument schema validation.

### 4.12 Overreliance

Threat:

Users or systems rely on agent output for legal, medical, financial, safety, or operational decisions without review.

Required controls:

- capability metadata should disclose limitations.
- high-risk actions should require approval.
- outputs should include uncertainty or provenance where relevant.
- platforms should define human oversight policies.

## 5. Security Headers

Signed HTTP and Webhook requests must include:

```http
Authorization: Bearer <api_key>
X-AIP-Key-Id: key_...
X-AIP-Timestamp: 2026-04-26T10:30:00Z
X-AIP-Nonce: nonce_...
X-AIP-Signature-256: sha256=...
Idempotency-Key: idem_...
```

## 6. Minimum Security Baseline

For public production deployments:

- TLS is mandatory.
- HMAC signing is mandatory for webhook and server-to-server calls.
- API keys must be scoped.
- secrets must be rotated.
- nonce replay cache must be enabled.
- raw secrets must never be logged.
- payload size limits must be enforced.
- task duration limits must be enforced.
- tool execution must be isolated.
- audit logs must be retained according to policy.

## 7. High-Impact Action Policy

High-impact actions include:

- sending money
- placing orders
- deleting data
- modifying permissions
- executing code
- accessing private repositories
- accessing medical, legal, financial, biometric, or children data
- controlling physical devices
- sending external communications on behalf of a user

For high-impact actions, AIP implementations should require one or more of:

- human approval
- policy engine approval
- step-up authentication
- dry-run preview
- reversible transaction
- dual control

## 8. Security Review Checklist

Before production:

- Verify all endpoints require TLS.
- Verify authentication and HMAC signing.
- Verify nonce replay rejection.
- Verify idempotency.
- Verify schema validation.
- Verify file and payload limits.
- Verify rate limits.
- Verify tool allowlist.
- Verify high-impact approval flow.
- Verify logs do not contain secrets.
- Verify audit events are emitted.
- Verify tenant isolation.
- Verify incident response contact and process.

## 9. External Security References

Relevant references:

- OWASP Top 10 for LLM Applications: prompt injection, insecure output handling, sensitive information disclosure, excessive agency, and related risks.
- OWASP MCP Top 10: token management, scope creep, tool poisoning, command injection, insufficient authentication, audit gaps, and context over-sharing.
- NIST AI RMF and NIST Generative AI Profile: AI risk governance, mapping, measuring, and managing AI risks.

