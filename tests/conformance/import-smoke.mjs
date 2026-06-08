import assert from "node:assert/strict";
import * as sdk from "../../sdks/js/src/index.js";

const expectedExports = [
  "AIPAgent",
  "NonceStore",
  "buildSignatureBaseString",
  "buildWebSocketUrl",
  "createHeartbeatEvent",
  "createSignedHeaders",
  "createSchemaValidator",
  "decodeEventFrame",
  "encodeEventFrame",
  "signRequest",
  "transitionTask",
  "validateAgentCard",
  "validateEventEnvelope",
  "validateMessage",
  "validateTask",
  "verifySignedRequest",
  "verifySignature"
];

for (const exportName of expectedExports) {
  assert.equal(typeof sdk[exportName], "function", `${exportName} should be exported`);
}

console.log(JSON.stringify({
  implementation: "aip-js-import-smoke",
  aip_version: "0.1",
  passed: expectedExports.length,
  failed: 0
}, null, 2));
