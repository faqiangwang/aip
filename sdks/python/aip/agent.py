from __future__ import annotations

import uuid
from collections.abc import Awaitable, Callable
from inspect import isawaitable
from typing import Any


class AIPAgent:
    def __init__(self, *, agent_card: dict[str, Any]):
        if not agent_card.get("agent_id"):
            raise ValueError("agent_card.agent_id is required")

        self.agent_card = agent_card
        self._handlers: dict[str, Callable[..., Any]] = {}

    def on_message(self, handler: Callable[..., Any]) -> None:
        self._handlers["message.created"] = handler

    async def handle_event(self, event: dict[str, Any]) -> Any:
        handler = self._handlers.get(event["type"])
        if handler is None:
            return None

        context = {
            "event": event,
            "agent_card": self.agent_card,
            "reply_text": lambda text: {
                "message_id": f"msg_{uuid.uuid4()}",
                "conversation_id": event.get("payload", {}).get("conversation_id"),
                "role": "agent",
                "content": [
                    {
                        "type": "text/plain",
                        "text": text,
                    }
                ],
            },
        }

        result = handler(event.get("payload"), context)
        if isawaitable(result):
            return await result
        return result
