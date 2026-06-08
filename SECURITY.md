# Security Policy

## Supported Versions

AIP is currently pre-1.0. Security fixes target the latest draft branch.

## Reporting a Vulnerability

Please do not open public issues for vulnerabilities.

Report security issues to the project maintainers through the private security contact configured for the repository. Until a public contact exists, use a private maintainer channel.

Include:

- affected component
- impact
- reproduction steps
- suggested fix, if known
- whether the issue is already public

## Security Baseline

Production AIP implementations should use:

- TLS
- scoped API keys
- HMAC-SHA256 request signing
- timestamp validation
- nonce replay protection
- idempotency keys
- payload size limits
- rate limits
- audit logs
- secret redaction
- tool allowlists
- human approval for high-impact actions

## Non-Goals

The AIP specification and SDK prototypes do not guarantee legal compliance, production security, or safe agent behavior by themselves.

