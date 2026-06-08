# AIP Security Guide

AIP endpoints should treat all external input as untrusted.

Minimum production controls:

- TLS for network transports.
- Bearer API key authentication.
- HMAC-SHA256 request signing.
- timestamp validation.
- nonce replay protection.
- idempotency for write operations.
- scope-based authorization.
- resource-level authorization.
- payload and file size limits.
- rate limits.
- audit logs.
- secret redaction.
- tool allowlists.

High-impact actions should require human approval or policy approval.

Examples of high-impact actions:

- executing code
- sending money
- deleting data
- changing permissions
- accessing private data
- sending external communications
- controlling physical devices

