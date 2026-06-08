import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../..");

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8");
}

function readJson(relativePath) {
  return JSON.parse(read(relativePath));
}

function exists(relativePath) {
  assert.ok(fs.existsSync(path.join(root, relativePath)), `${relativePath} should exist`);
}

function testRequiredFiles() {
  [
    "README.md",
    "LICENSE",
    "CONTRIBUTING.md",
    "SECURITY.md",
    "CODE_OF_CONDUCT.md",
    "GOVERNANCE.md",
    "CHANGELOG.md",
    "RELEASE.md",
    "ROADMAP.md",
    "PRODUCTION_READINESS.md",
    "releases/v0.1.0-draft.md",
    "package.json",
    "Dockerfile",
    ".dockerignore",
    "docker-compose.yml",
    ".github/workflows/ci.yml",
    ".github/ISSUE_TEMPLATE/bug_report.md",
    ".github/ISSUE_TEMPLATE/proposal.md",
    ".github/pull_request_template.md",
    "proposals/0000-template.md",
    "docs/quickstart.md",
    "docs/conformance.md",
    "docs/security.md",
    "docs/sdk-api.md",
    "docs/realtime.md",
    "docs/reference-server.md",
    "docs/production-reference-server.md",
    "docs/api-reference.md",
    "docs/release-readiness.md",
    "docs/architecture.md",
    "docs/compatibility.md",
    "docs/faq.md",
    "docs/assets/aip-architecture.svg",
    "docs/assets/aip-run-screenshot.svg",
    "scripts/generate_readme_assets.py",
    "tests/conformance/import-smoke.mjs",
    "tests/conformance/import_smoke.py",
    "tests/conformance/reference-node-server-smoke.mjs",
    "tests/conformance/check-release.mjs",
    "tests/conformance/schema-validator.mjs",
    "tests/fixtures/valid/agent-card.json",
    "tests/fixtures/invalid/agent-card-missing-id.json",
    "reference/node-server/agent-card.json",
    "reference/node-server/smoke-client.mjs",
    "reference/node-server/src/app.mjs",
    "reference/node-server/src/config.mjs",
    "reference/node-server/src/http-utils.mjs",
    "reference/node-server/src/rate-limit.mjs",
    "reference/node-server/src/schemas.mjs",
    "reference/node-server/src/server.mjs",
    "reference/node-server/src/storage.mjs"
  ].forEach(exists);
}

function testSchemas() {
  const schemas = [
    "schemas/common.schema.json",
    "schemas/agent-card.schema.json",
    "schemas/event-envelope.schema.json",
    "schemas/message.schema.json",
    "schemas/task.schema.json",
    "schemas/error.schema.json"
  ];

  for (const file of schemas) {
    const schema = readJson(file);
    assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
    assert.ok(schema.$id.startsWith("https://aip.dev/schemas/"));
    assert.ok(schema.title);
    assert.ok(schema.type);
  }
}

function testOpenApi() {
  const openapi = read("openapi/aip-v1.yaml");
  assert.match(openapi, /openapi:\s*3\.1\.0/);
  assert.match(openapi, /title:\s*Agent Interaction Protocol API/);
  assert.match(openapi, /\/\.well-known\/aip-agent\.json:/);
  assert.match(openapi, /\/aip\/v1\/events:/);
  assert.match(openapi, /\/aip\/v1\/messages:/);
  assert.match(openapi, /\/aip\/v1\/tasks:/);
}

function testSpecs() {
  [
    "specs/AIP-SPEC.md",
    "specs/AIP-SECURITY.md",
    "specs/AIP-COMPLIANCE.md",
    "specs/AIP-TRANSPORT.md"
  ].forEach(exists);
}

function testExamples() {
  [
    "examples/echo-agent/agent-card.json",
    "examples/echo-agent/echo.mjs",
    "examples/echo-agent/echo.py",
    "examples/webhook-agent/agent-card.json",
    "examples/webhook-agent/server.mjs",
    "examples/webhook-agent/send-signed-message.mjs",
    "examples/research-agent/agent-card.json",
    "examples/research-agent/research.mjs",
    "examples/research-agent/research.py",
    "examples/realtime-agent/frame-demo.mjs",
    "examples/reference-server/agent-card.json",
    "examples/reference-server/server.mjs",
    "examples/reference-server/smoke-client.mjs",
    "examples/multi-language/README.md",
    "examples/multi-language/javascript/aip_client.mjs",
    "examples/multi-language/python/aip_client.py",
    "examples/multi-language/ruby/aip_client.rb"
  ].forEach(exists);
}

function testSdkPackaging() {
  [
    "sdks/js/package.json",
    "sdks/js/README.md",
    "sdks/js/src/index.js",
    "sdks/js/src/realtime.js",
    "sdks/js/src/schema-validator.js",
    "sdks/python/pyproject.toml",
    "sdks/python/README.md",
    "sdks/python/aip/__init__.py",
    "sdks/python/aip/realtime.py"
  ].forEach(exists);

  const jsPackage = readJson("sdks/js/package.json");
  assert.equal(jsPackage.name, "@aip-protocol/sdk");
  assert.equal(jsPackage.type, "module");
  assert.ok(jsPackage.files.includes("src"));

  const pyproject = read("sdks/python/pyproject.toml");
  assert.match(pyproject, /name = "aip-protocol-sdk"/);
  assert.match(pyproject, /requires-python = ">=3\.9"/);
}

const tests = [
  testRequiredFiles,
  testSchemas,
  testOpenApi,
  testSpecs,
  testExamples,
  testSdkPackaging
];

let passed = 0;

for (const test of tests) {
  test();
  passed += 1;
  console.log(`ok ${passed} - ${test.name}`);
}

console.log(JSON.stringify({
  implementation: "aip-artifacts",
  aip_version: "0.1",
  passed,
  failed: 0
}, null, 2));
