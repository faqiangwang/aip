from __future__ import annotations

from copy import deepcopy
from datetime import datetime, timezone


TASK_TRANSITIONS = {
    "created": ["queued", "accepted", "cancelled", "expired"],
    "queued": ["accepted", "running", "cancelled", "expired"],
    "accepted": ["running", "awaiting_input", "cancelled", "expired"],
    "running": ["streaming", "awaiting_input", "paused", "completed", "failed", "cancelled", "expired"],
    "streaming": ["running", "completed", "failed", "cancelled", "expired"],
    "awaiting_input": ["running", "cancelled", "expired"],
    "paused": ["running", "cancelled", "expired"],
    "completed": [],
    "failed": [],
    "cancelled": [],
    "expired": [],
}


def can_transition_task(from_status: str, to_status: str) -> bool:
    return to_status in TASK_TRANSITIONS.get(from_status, [])


def transition_task(task: dict, next_status: str, now: str | None = None) -> dict:
    if not can_transition_task(task["status"], next_status):
        raise ValueError(f"Invalid task transition: {task['status']} -> {next_status}")

    now = now or datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
    updated = deepcopy(task)
    updated["status"] = next_status
    updated["updated_at"] = now
    return updated
