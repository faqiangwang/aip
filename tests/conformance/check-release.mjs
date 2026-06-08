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

function testReleaseDocs() {
  [
    "README.md",
    "CHANGELOG.md",
    "RELEASE.md",
    "ROADMAP.md",
    "PRODUCTION_READINESS.md",
    "releases/v0.1.0-draft.md",
    "docs/release-readiness.md",
    "docs/api-reference.md",
    "docs/reference-server.md",
    "docs/production-reference-server.md",
    "docs/architecture.md",
    "docs/compatibility.md",
    "docs/faq.md",
    "SECURITY.md",
    "CONTRIBUTING.md"
  ].forEach(exists);
}

function testPackageMetadata() {
  const rootPackage = readJson("package.json");
  assert.equal(rootPackage.name, "aip-protocol");
  assert.equal(rootPackage.version, "0.1.0");
  assert.ok(rootPackage.scripts.check);

  const jsPackage = readJson("sdks/js/package.json");
  assert.equal(jsPackage.version, "0.1.0");
  assert.equal(jsPackage.license, "Apache-2.0");
  assert.ok(jsPackage.engines.node);

  const pyproject = read("sdks/python/pyproject.toml");
  assert.match(pyproject, /version = "0\.1\.0"/);
  assert.match(pyproject, /license = \{ text = "Apache-2\.0" \}/);
}

function testFixtures() {
  [
    "tests/fixtures/valid/agent-card.json",
    "tests/fixtures/valid/event-envelope.json",
    "tests/fixtures/valid/message.json",
    "tests/fixtures/valid/task.json",
    "tests/fixtures/valid/error.json",
    "tests/fixtures/invalid/agent-card-missing-id.json",
    "tests/fixtures/invalid/event-envelope-bad-version.json",
    "tests/fixtures/invalid/message-empty-content.json",
    "tests/fixtures/invalid/task-invalid-status.json",
    "tests/fixtures/invalid/error-bad-code.json"
  ].forEach(exists);
}

const tests = [
  testReleaseDocs,
  testPackageMetadata,
  testFixtures
];

let passed = 0;

for (const test of tests) {
  test();
  passed += 1;
  console.log(`ok ${passed} - ${test.name}`);
}

console.log(JSON.stringify({
  implementation: "aip-release-check",
  aip_version: "0.1",
  passed,
  failed: 0
}, null, 2));
