from __future__ import annotations

import json
from datetime import datetime, timezone
from urllib.parse import urlencode, urlparse, urlunparse, parse_qsl


def encode_event_frame(event: dict) -> str:
    return json.dumps(event, separators=(",", ":"))


def decode_event_frame(frame: str) -> dict:
    event = json.loads(frame)

    if not isinstance(event, dict):
        raise ValueError("AIP WebSocket frame must decode to an event object")

    if event.get("aip_version") != "0.1":
        raise ValueError("AIP WebSocket frame requires aip_version 0.1")

    for key in ["type", "event_id", "source", "created_at", "payload"]:
        if key not in event:
            raise ValueError(f"AIP WebSocket frame missing {key}")

    return event


def create_heartbeat_event(
    *,
    agent_id: str,
    event_id: str,
    now: str | None = None,
    status: str = "online",
) -> dict:
    now = now or datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")

    return {
        "aip_version": "0.1",
        "type": "agent.heartbeat",
        "event_id": event_id,
        "source": {
            "type": "agent",
            "id": agent_id,
        },
        "created_at": now,
        "payload": {
            "status": status,
        },
    }


def build_websocket_url(*, base_url: str, agent_id: str, last_event_id: str | None = None) -> str:
    parsed = urlparse(base_url)
    query = dict(parse_qsl(parsed.query))
    query["agent_id"] = agent_id

    if last_event_id:
        query["last_event_id"] = last_event_id

    return urlunparse(parsed._replace(query=urlencode(query)))

