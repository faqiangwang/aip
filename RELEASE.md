# Release Process

AIP is pre-1.0. Releases are draft snapshots.

## Draft Release Checklist

- Run JavaScript conformance tests.
- Run Python conformance tests.
- Run artifact checks.
- Run examples.
- Update `CHANGELOG.md`.
- Confirm spec version.
- Confirm SDK versions.
- Confirm schemas use the expected `$id`.
- Confirm OpenAPI version.
- Confirm security notes are current.

## Versioning

Before v1.0:

- minor versions may include breaking protocol changes
- patch versions should be documentation, tests, or implementation fixes

After v1.0:

- breaking changes require a major version
- compatible additions require a minor version
- fixes require a patch version

