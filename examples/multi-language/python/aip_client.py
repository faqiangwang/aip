import hashlib
import hmac
import json


SECRET = "demo_secret"


def sha256_hex(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def sign_request(*, method: str, path: str, timestamp: str, nonce: str, raw_body: str) -> str:
    base_string = "\n".join(
        [
            method.upper(),
            path,
            timestamp,
            nonce,
            sha256_hex(raw_body),
        ]
    )
    digest = hmac.new(
        SECRET.encode("utf-8"),
        base_string.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()
    return f"sha256={digest}"


message = {
    "message_id": "msg_python_demo",
    "conversation_id": "conv_multi_language",
    "role": "user",
    "content": [
        {
            "type": "text/plain",
            "text": "Hello AIP from Python",
        }
    ],
}

raw_body = json.dumps(message, separators=(",", ":"))
timestamp = "2026-04-26T10:30:00Z"
nonce = "nonce_python_demo"
headers = {
    "Authorization": "Bearer demo_api_key",
    "X-AIP-Key-Id": "demo_key",
    "X-AIP-Timestamp": timestamp,
    "X-AIP-Nonce": nonce,
    "X-AIP-Signature-256": sign_request(
        method="POST",
        path="/aip/v1/messages",
        timestamp=timestamp,
        nonce=nonce,
        raw_body=raw_body,
    ),
    "Idempotency-Key": "idem_python_demo",
}

reply = {
    "message_id": "msg_python_reply",
    "conversation_id": message["conversation_id"],
    "role": "agent",
    "content": [
        {
            "type": "text/plain",
            "text": f"Python agent received: {message['content'][0]['text']}",
        }
    ],
}

print(json.dumps({"language": "python", "headers": headers, "message": message, "reply": reply}, indent=2))

