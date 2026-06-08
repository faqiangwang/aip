# Contributing to AIP

Thanks for helping improve AIP.

## Project Status

AIP is currently a v0.1 draft. Breaking changes are expected until v1.0.

## Contribution Types

You can contribute:

- specification clarifications
- JSON Schema improvements
- OpenAPI improvements
- SDK fixes
- examples
- conformance tests
- security documentation
- interoperability notes

## Development

Run conformance tests:

```sh
npm test
```

Run examples:

```sh
node examples/echo-agent/echo.mjs
python3 examples/echo-agent/echo.py
```

## Specification Changes

Protocol changes should be proposed as an AIP Enhancement Proposal, or AEP.

Use:

```text
proposals/0000-template.md
```

Each proposal should include:

- motivation
- protocol changes
- compatibility impact
- security impact
- privacy impact
- conformance impact
- migration plan

## Pull Request Checklist

- Tests pass.
- Schemas are updated when object shapes change.
- OpenAPI is updated when HTTP behavior changes.
- Specs are updated when protocol behavior changes.
- Security and privacy impact is considered.
- Breaking changes are clearly marked.

