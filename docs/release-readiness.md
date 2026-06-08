# Release Readiness

This checklist is for publishing an AIP draft release.

## Required Checks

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

## Documentation

- README is current.
- Specs are current.
- OpenAPI is current.
- Schemas are current.
- SDK docs are current.
- Security docs are current.
- Compliance docs are current.
- Changelog is updated.
- Release notes are prepared.
- Production readiness documentation is current.
- Docker deployment example is current.

## SDKs

- JavaScript package metadata is present.
- JavaScript imports work.
- Python package metadata is present.
- Python imports work.
- Examples run.

## Protocol

- valid fixtures pass schema validation.
- invalid fixtures fail schema validation.
- task state transitions are tested.
- signing and verification are tested.
- replay protection is tested.
- minimal reference server smoke test passes when run manually.
- production-oriented reference server smoke test passes in CI.

## Release Notes

Use:

```text
releases/v0.1.0-draft.md
```

## Not Yet Stable

AIP v0.1 is a draft. Do not claim:

- stable standard status
- production security
- legal compliance
- regulated-domain certification
