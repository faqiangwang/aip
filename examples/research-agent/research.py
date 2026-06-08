from __future__ import annotations

import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "sdks" / "python"))

from aip import transition_task


AGENT_CARD = {
    "agent_id": "agent_research_001",
}


def create_task(topic: str) -> dict:
    now = "2026-04-26T10:30:00Z"
    return {
        "task_id": "task_research_example",
        "type": "research.report.generate",
        "status": "created",
        "created_by": {
            "type": "user",
            "id": "user_example",
        },
        "assigned_to": {
            "type": "agent",
            "id": AGENT_CARD["agent_id"],
        },
        "input": {
            "topic": topic,
        },
        "output": None,
        "progress": {
            "percent": 0,
            "message": "Task created",
        },
        "created_at": now,
        "updated_at": now,
        "deadline_at": "2026-04-26T11:30:00Z",
    }


def with_progress(task: dict, percent: int, message: str) -> dict:
    updated = dict(task)
    updated["progress"] = {
        "percent": percent,
        "message": message,
    }
    return updated


def complete_research_task(task: dict) -> dict:
    updated = dict(task)
    topic = updated["input"]["topic"]
    updated["status"] = "completed"
    updated["updated_at"] = "2026-04-26T10:33:00Z"
    updated["progress"] = {
        "percent": 100,
        "message": "Report completed",
    }
    updated["output"] = {
        "content": [
            {
                "type": "text/markdown",
                "text": "\n".join(
                    [
                        f"# {topic}",
                        "",
                        "## Summary",
                        "",
                        "AIP should define interoperable agent identity, event envelopes, messages, tasks, transports, and security controls.",
                        "",
                        "## Key Points",
                        "",
                        "- Agent Card enables capability discovery.",
                        "- Event Envelope enables routing, tracing, and idempotency.",
                        "- Task lifecycle enables long-running and asynchronous work.",
                        "- HMAC, nonce, and idempotency reduce common integration risks.",
                    ]
                ),
            }
        ],
        "references": [
            {
                "title": "AIP Core Specification v0.1",
                "uri": "aip://specs/core",
            }
        ],
    }
    return updated


task = create_task("Agent Interaction Protocol")
print(json.dumps({"event": "task.created", "task": task}, indent=2))

task = transition_task(task, "accepted", "2026-04-26T10:30:10Z")
task = with_progress(task, 10, "Task accepted")
print(json.dumps({"event": "task.accepted", "task": task}, indent=2))

task = transition_task(task, "running", "2026-04-26T10:30:30Z")
task = with_progress(task, 60, "Drafting report")
print(json.dumps({"event": "task.progress.updated", "task": task}, indent=2))

task = complete_research_task(task)
print(json.dumps({"event": "task.completed", "task": task}, indent=2))
