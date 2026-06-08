from __future__ import annotations

import asyncio
import json
import sys
from datetime import datetime, timezone
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "sdks" / "python"))

from aip import (  # noqa: E402
    AIPAgent,
    NonceStore,
    build_signature_base_string,
    build_websocket_url,
    can_transition_task,
    create_signed_headers,
    create_heartbeat_event,
    decode_event_frame,
    encode_event_frame,
    is_timestamp_within_window,
    sign_request,
    transition_task,
    validate_agent_card,
    validate_event_envelope,
    validate_message,
    validate_task,
    verify_signed_request,
    verify_signature,
)


def read_json(relative_path: str) -> dict:
    return json.loads((ROOT / relative_path).read_text(encoding="utf-8"))


def test_agent_card_shape() -> None:
    card = read_json("examples/echo-agent/agent-card.json")
    assert validate_agent_card(card) is True
    assert card["aip_version"] == "0.1"
    assert "chat.text" in card["capabilities"]


def test_event_envelope_shape() -> None:
    event = {
        "aip_version": "0.1",
        "type": "message.created",
        "event_id": "evt_test",
        "source": {
            "type": "user",
            "id": "user_test",
        },
        "created_at": "2026-04-26T10:30:00Z",
        "payload": {},
    }

    assert validate_event_envelope(event) is True

    try:
        validate_event_envelope({**event, "aip_version": "0.2"})
    except ValueError:
        pass
    else:
        raise AssertionError("invalid AIP version should fail")


def test_message_shape() -> None:
    message = {
        "message_id": "msg_test",
        "role": "user",
        "content": [
            {
                "type": "text/plain",
                "text": "hello",
            }
        ],
    }

    assert validate_message(message) is True


def test_task_shape() -> None:
    task = {
        "task_id": "task_test",
        "type": "test",
        "status": "created",
        "created_by": {
            "type": "agent",
            "id": "agent_test",
        },
        "created_at": "2026-04-26T10:30:00Z",
        "updated_at": "2026-04-26T10:30:00Z",
    }

    assert validate_task(task) is True


def test_signing() -> None:
    raw_body = json.dumps({"hello": "aip"}, separators=(",", ":"))
    input_data = {
        "method": "POST",
        "path": "/aip/v1/events",
        "timestamp": "2026-04-26T10:30:00Z",
        "nonce": "nonce_test",
        "raw_body": raw_body,
        "secret": "secret_test",
    }

    base_string = build_signature_base_string(**{k: input_data[k] for k in ["method", "path", "timestamp", "nonce", "raw_body"]})
    assert len(base_string.split("\n")) == 5

    signature = sign_request(**input_data)
    assert signature.startswith("sha256=")
    assert verify_signature(**input_data, signature=signature) is True
    assert verify_signature(**input_data, signature="sha256=bad") is False


def test_timestamp_window() -> None:
    now = datetime.fromisoformat("2026-04-26T10:30:00+00:00")
    assert is_timestamp_within_window("2026-04-26T10:29:00Z", 300, now) is True
    assert is_timestamp_within_window("2026-04-26T10:20:00Z", 300, now) is False
    assert is_timestamp_within_window("not-a-date", 300, now) is False


def test_nonce_store() -> None:
    store = NonceStore(ttl_seconds=1)
    assert store.check_and_store("nonce_a", 1000.0) is True
    assert store.check_and_store("nonce_a", 1000.0) is False
    assert store.check_and_store("nonce_a", 1002.0) is True


def test_signed_request_verification() -> None:
    raw_body = json.dumps({"hello": "aip"}, separators=(",", ":"))
    headers = create_signed_headers(
        api_key="api_test",
        key_id="key_test",
        secret="secret_test",
        method="POST",
        path="/aip/v1/events",
        raw_body=raw_body,
        timestamp="2026-04-26T10:30:00Z",
        nonce="nonce_test",
        idempotency_key="idem_test",
    )

    nonce_store = NonceStore()
    valid = verify_signed_request(
        method="POST",
        path="/aip/v1/events",
        headers=headers,
        raw_body=raw_body,
        secret="secret_test",
        nonce_store=nonce_store,
        now=datetime.fromisoformat("2026-04-26T10:30:01+00:00"),
    )
    assert valid["ok"] is True

    replayed = verify_signed_request(
        method="POST",
        path="/aip/v1/events",
        headers=headers,
        raw_body=raw_body,
        secret="secret_test",
        nonce_store=nonce_store,
        now=datetime.fromisoformat("2026-04-26T10:30:02+00:00"),
    )
    assert replayed["ok"] is False
    assert replayed["code"] == "invalid_signature"

    replay_safety_store = NonceStore()
    replay_safe_headers = create_signed_headers(
        api_key="api_test",
        key_id="key_test",
        secret="secret_test",
        method="POST",
        path="/aip/v1/events",
        raw_body=raw_body,
        timestamp="2026-04-26T10:30:00Z",
        nonce="nonce_replay_safe",
        idempotency_key="idem_replay_safe",
    )
    bad_signature_with_store = verify_signed_request(
        method="POST",
        path="/aip/v1/events",
        headers={**replay_safe_headers, "X-AIP-Signature-256": "sha256=bad"},
        raw_body=raw_body,
        secret="secret_test",
        nonce_store=replay_safety_store,
        now=datetime.fromisoformat("2026-04-26T10:30:01+00:00"),
    )
    assert bad_signature_with_store["ok"] is False

    good_after_bad_signature = verify_signed_request(
        method="POST",
        path="/aip/v1/events",
        headers=replay_safe_headers,
        raw_body=raw_body,
        secret="secret_test",
        nonce_store=replay_safety_store,
        now=datetime.fromisoformat("2026-04-26T10:30:02+00:00"),
    )
    assert good_after_bad_signature["ok"] is True


def test_task_transitions() -> None:
    assert can_transition_task("created", "queued") is True
    assert can_transition_task("completed", "running") is False

    task = {
        "task_id": "task_test",
        "type": "test",
        "status": "created",
        "created_by": {
            "type": "agent",
            "id": "agent_test",
        },
        "created_at": "2026-04-26T10:30:00Z",
        "updated_at": "2026-04-26T10:30:00Z",
    }

    updated = transition_task(task, "queued", "2026-04-26T10:31:00Z")
    assert updated["status"] == "queued"
    assert updated["updated_at"] == "2026-04-26T10:31:00Z"

    try:
        transition_task(updated, "completed")
    except ValueError:
        pass
    else:
        raise AssertionError("invalid task transition should fail")


def test_realtime_frames() -> None:
    url = build_websocket_url(
        base_url="wss://platform.example.com/aip/v1/ws",
        agent_id="agent_test",
        last_event_id="evt_last",
    )
    assert url == "wss://platform.example.com/aip/v1/ws?agent_id=agent_test&last_event_id=evt_last"

    heartbeat = create_heartbeat_event(
        agent_id="agent_test",
        event_id="evt_heartbeat",
        now="2026-04-26T10:30:00Z",
    )
    frame = encode_event_frame(heartbeat)
    decoded = decode_event_frame(frame)

    assert decoded["type"] == "agent.heartbeat"
    assert decoded["source"]["id"] == "agent_test"

    try:
        decode_event_frame(json.dumps({"aip_version": "0.2"}))
    except ValueError:
        pass
    else:
        raise AssertionError("invalid realtime frame should fail")


async def test_agent_handler() -> None:
    card = read_json("examples/echo-agent/agent-card.json")
    agent = AIPAgent(agent_card=card)

    def on_message(message, ctx):
        return ctx["reply_text"](f"Echo: {message['content'][0]['text']}")

    agent.on_message(on_message)

    response = await agent.handle_event(
        {
            "aip_version": "0.1",
            "type": "message.created",
            "event_id": "evt_test",
            "source": {
                "type": "user",
                "id": "user_test",
            },
            "created_at": "2026-04-26T10:30:00Z",
            "payload": {
                "message_id": "msg_test",
                "conversation_id": "conv_test",
                "role": "user",
                "content": [
                    {
                        "type": "text/plain",
                        "text": "hello",
                    }
                ],
            },
        }
    )

    assert response["role"] == "agent"
    assert response["conversation_id"] == "conv_test"
    assert response["content"][0]["text"] == "Echo: hello"


async def main() -> None:
    tests = [
        test_agent_card_shape,
        test_event_envelope_shape,
        test_message_shape,
        test_task_shape,
        test_signing,
        test_timestamp_window,
        test_nonce_store,
        test_signed_request_verification,
        test_task_transitions,
        test_realtime_frames,
        test_agent_handler,
    ]

    passed = 0
    for test in tests:
        result = test()
        if asyncio.iscoroutine(result):
            await result
        passed += 1
        print(f"ok {passed} - {test.__name__}")

    print(
        json.dumps(
            {
                "implementation": "aip-python-sdk",
                "aip_version": "0.1",
                "passed": passed,
                "failed": 0,
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    asyncio.run(main())
