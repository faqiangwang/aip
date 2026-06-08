export function assertObject(value, name) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${name} must be an object`);
  }
}

export function assertRequired(value, keys, name) {
  assertObject(value, name);

  for (const key of keys) {
    if (!(key in value)) {
      throw new Error(`${name}.${key} is required`);
    }
  }
}

export function validateAgentCard(card) {
  assertRequired(
    card,
    ["aip_version", "agent_id", "name", "capabilities", "modalities", "transports", "auth"],
    "agentCard"
  );

  if (card.aip_version !== "0.1") {
    throw new Error("agentCard.aip_version must be 0.1");
  }

  if (!Array.isArray(card.capabilities) || card.capabilities.length === 0) {
    throw new Error("agentCard.capabilities must be a non-empty array");
  }

  if (!Array.isArray(card.transports) || card.transports.length === 0) {
    throw new Error("agentCard.transports must be a non-empty array");
  }

  return true;
}

export function validateEventEnvelope(event) {
  assertRequired(event, ["aip_version", "type", "event_id", "source", "created_at", "payload"], "event");

  if (event.aip_version !== "0.1") {
    throw new Error("event.aip_version must be 0.1");
  }

  assertRequired(event.source, ["type", "id"], "event.source");
  return true;
}

export function validateMessage(message) {
  assertRequired(message, ["message_id", "role", "content"], "message");

  if (!Array.isArray(message.content) || message.content.length === 0) {
    throw new Error("message.content must be a non-empty array");
  }

  for (const part of message.content) {
    assertRequired(part, ["type"], "message.content[]");
  }

  return true;
}

export function validateTask(task) {
  assertRequired(task, ["task_id", "type", "status", "created_by", "created_at", "updated_at"], "task");
  assertRequired(task.created_by, ["type", "id"], "task.created_by");
  return true;
}
