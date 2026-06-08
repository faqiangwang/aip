# Conformance

AIP conformance tests verify that an implementation follows the v0.1 draft.

Current test coverage:

- schema files exist and are parseable
- JSON Schema subset validation for Agent Card, Event Envelope, Message, Task, and Error
- Agent Card shape
- Event Envelope shape
- Message shape
- Task shape
- Error shape
- HMAC signing and verification
- signed request headers
- timestamp skew validation
- nonce replay cache
- task state transitions
- JavaScript Agent handler
- Python Agent handler
- realtime frame utilities
- Research Agent task example artifacts
- HTTP reference server artifacts
- multi-language AIP demo artifacts
- README image assets
- required repository artifacts
- OpenAPI draft structure
- SDK packaging metadata
- SDK import smoke tests
- production-oriented reference server smoke test
- release readiness checks
- schema fixtures for valid and invalid examples

Run:

```sh
node tests/conformance/run-node-tests.mjs
python3 tests/conformance/run_python_tests.py
node tests/conformance/import-smoke.mjs
python3 tests/conformance/import_smoke.py
node tests/conformance/reference-node-server-smoke.mjs
node tests/conformance/check-artifacts.mjs
node tests/conformance/check-release.mjs
```

Conformance will become stricter as v0.1 stabilizes.
