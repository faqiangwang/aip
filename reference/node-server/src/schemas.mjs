import fs from "node:fs";
import path from "node:path";
import { createSchemaValidator } from "../../../sdks/js/src/index.js";

export function loadSchemas(root) {
  const schemaDir = path.join(root, "schemas");
  const registry = {
    "common.schema.json": JSON.parse(fs.readFileSync(path.join(schemaDir, "common.schema.json"), "utf8")),
    "agent-card.schema.json": JSON.parse(fs.readFileSync(path.join(schemaDir, "agent-card.schema.json"), "utf8")),
    "event-envelope.schema.json": JSON.parse(fs.readFileSync(path.join(schemaDir, "event-envelope.schema.json"), "utf8")),
    "message.schema.json": JSON.parse(fs.readFileSync(path.join(schemaDir, "message.schema.json"), "utf8")),
    "task.schema.json": JSON.parse(fs.readFileSync(path.join(schemaDir, "task.schema.json"), "utf8")),
    "error.schema.json": JSON.parse(fs.readFileSync(path.join(schemaDir, "error.schema.json"), "utf8"))
  };

  return {
    registry,
    validator: createSchemaValidator(registry)
  };
}

