import asyncio
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "sdks" / "python"))

from aip import AIPAgent


AGENT_CARD = {
    "aip_version": "0.1",
    "agent_id": "agent_echo_001",
    "name": "Echo Agent",
    "capabilities": ["chat.text"],
    "modalities": {
        "input": ["text/plain"],
        "output": ["text/plain"],
    },
    "transports": [
        {
            "type": "https",
            "endpoint": "https://example.com/aip/v1",
        }
    ],
    "auth": {
        "schemes": ["bearer", "hmac-sha256"],
    },
}


async def main() -> None:
    agent = AIPAgent(agent_card=AGENT_CARD)

    def on_message(message, ctx):
        text = "\n".join(
            part["text"]
            for part in message["content"]
            if part["type"] == "text/plain"
        )
        return ctx["reply_text"](f"Echo: {text}")

    agent.on_message(on_message)

    event = {
        "aip_version": "0.1",
        "type": "message.created",
        "event_id": "evt_example",
        "source": {
            "type": "user",
            "id": "user_example",
        },
        "target": {
            "type": "agent",
            "id": AGENT_CARD["agent_id"],
        },
        "created_at": "2026-04-26T10:30:00Z",
        "payload": {
            "message_id": "msg_example",
            "conversation_id": "conv_example",
            "role": "user",
            "content": [
                {
                    "type": "text/plain",
                    "text": "Hello AIP",
                }
            ],
        },
    }

    print(await agent.handle_event(event))


if __name__ == "__main__":
    asyncio.run(main())
