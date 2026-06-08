from __future__ import annotations


def _require_object(value: dict, name: str) -> None:
    if not isinstance(value, dict):
        raise ValueError(f"{name} must be an object")


def _require_keys(value: dict, keys: list[str], name: str) -> None:
    _require_object(value, name)
    for key in keys:
        if key not in value:
            raise ValueError(f"{name}.{key} is required")


def validate_agent_card(card: dict) -> bool:
    _require_keys(
        card,
        ["aip_version", "agent_id", "name", "capabilities", "modalities", "transports", "auth"],
        "agent_card",
    )

    if card["aip_version"] != "0.1":
        raise ValueError("agent_card.aip_version must be 0.1")

    if not isinstance(card["capabilities"], list) or not card["capabilities"]:
        raise ValueError("agent_card.capabilities must be a non-empty array")

    if not isinstance(card["transports"], list) or not card["transports"]:
        raise ValueError("agent_card.transports must be a non-empty array")

    return True


def validate_event_envelope(event: dict) -> bool:
    _require_keys(event, ["aip_version", "type", "event_id", "source", "created_at", "payload"], "event")

    if event["aip_version"] != "0.1":
        raise ValueError("event.aip_version must be 0.1")

    _require_keys(event["source"], ["type", "id"], "event.source")
    return True


def validate_message(message: dict) -> bool:
    _require_keys(message, ["message_id", "role", "content"], "message")

    if not isinstance(message["content"], list) or not message["content"]:
        raise ValueError("message.content must be a non-empty array")

    for part in message["content"]:
        _require_keys(part, ["type"], "message.content[]")

    return True


def validate_task(task: dict) -> bool:
    _require_keys(task, ["task_id", "type", "status", "created_by", "created_at", "updated_at"], "task")
    _require_keys(task["created_by"], ["type", "id"], "task.created_by")
    return True
