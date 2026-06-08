from __future__ import annotations

import hashlib
import hmac
import uuid
from datetime import datetime, timezone
from time import time


def sha256_hex(value: str | bytes) -> str:
    if isinstance(value, str):
        value = value.encode("utf-8")
    return hashlib.sha256(value).hexdigest()


def build_signature_base_string(
    *,
    method: str,
    path: str,
    timestamp: str,
    nonce: str,
    raw_body: str | bytes,
) -> str:
    return "\n".join(
        [
            method.upper(),
            path,
            timestamp,
            nonce,
            sha256_hex(raw_body),
        ]
    )


def sign_request(
    *,
    method: str,
    path: str,
    timestamp: str,
    nonce: str,
    raw_body: str | bytes,
    secret: str,
) -> str:
    base_string = build_signature_base_string(
        method=method,
        path=path,
        timestamp=timestamp,
        nonce=nonce,
        raw_body=raw_body,
    )
    digest = hmac.new(
        secret.encode("utf-8"),
        base_string.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()
    return f"sha256={digest}"


def verify_signature(
    *,
    method: str,
    path: str,
    timestamp: str,
    nonce: str,
    raw_body: str | bytes,
    secret: str,
    signature: str,
) -> bool:
    expected = sign_request(
        method=method,
        path=path,
        timestamp=timestamp,
        nonce=nonce,
        raw_body=raw_body,
        secret=secret,
    )
    return hmac.compare_digest(expected, signature or "")


def is_timestamp_within_window(timestamp: str, window_seconds: int = 300, now: datetime | None = None) -> bool:
    try:
        normalized = timestamp.replace("Z", "+00:00")
        parsed = datetime.fromisoformat(normalized)
    except ValueError:
        return False

    now = now or datetime.now(timezone.utc)

    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)

    diff = abs((now - parsed).total_seconds())
    return diff <= window_seconds


class NonceStore:
    def __init__(self, ttl_seconds: int = 300):
        self.ttl_seconds = ttl_seconds
        self.seen: dict[str, float] = {}

    def prune(self, now: float | None = None) -> None:
        now = now or time()
        expired = [nonce for nonce, expires_at in self.seen.items() if expires_at <= now]
        for nonce in expired:
            del self.seen[nonce]

    def has(self, nonce: str, now: float | None = None) -> bool:
        self.prune(now)
        return nonce in self.seen

    def add(self, nonce: str, now: float | None = None) -> None:
        now = now or time()
        self.prune(now)
        self.seen[nonce] = now + self.ttl_seconds

    def check_and_store(self, nonce: str, now: float | None = None) -> bool:
        if self.has(nonce, now):
            return False
        self.add(nonce, now)
        return True


def verify_signed_request(
    *,
    method: str,
    path: str,
    headers: dict[str, str],
    raw_body: str | bytes,
    secret: str,
    nonce_store: NonceStore | None = None,
    window_seconds: int = 300,
    now: datetime | None = None,
) -> dict:
    lower_headers = {key.lower(): value for key, value in headers.items()}
    timestamp = lower_headers.get("x-aip-timestamp")
    nonce = lower_headers.get("x-aip-nonce")
    signature = lower_headers.get("x-aip-signature-256")

    if not timestamp or not nonce or not signature:
        return {
            "ok": False,
            "code": "invalid_request",
            "message": "Missing AIP signature headers.",
        }

    if not is_timestamp_within_window(timestamp, window_seconds, now):
        return {
            "ok": False,
            "code": "invalid_signature",
            "message": "AIP timestamp is outside the allowed window.",
        }

    if nonce_store and not nonce_store.check_and_store(nonce):
        return {
            "ok": False,
            "code": "invalid_signature",
            "message": "AIP nonce has already been used.",
        }

    valid = verify_signature(
        method=method,
        path=path,
        timestamp=timestamp,
        nonce=nonce,
        raw_body=raw_body,
        secret=secret,
        signature=signature,
    )

    if not valid:
        return {
            "ok": False,
            "code": "invalid_signature",
            "message": "AIP request signature is invalid.",
        }

    return {"ok": True}


def create_signed_headers(
    *,
    api_key: str,
    key_id: str,
    secret: str,
    method: str,
    path: str,
    raw_body: str | bytes,
    timestamp: str | None = None,
    nonce: str | None = None,
    idempotency_key: str | None = None,
) -> dict[str, str]:
    timestamp = timestamp or datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
    nonce = nonce or str(uuid.uuid4())
    idempotency_key = idempotency_key or str(uuid.uuid4())

    return {
        "Authorization": f"Bearer {api_key}",
        "X-AIP-Key-Id": key_id,
        "X-AIP-Timestamp": timestamp,
        "X-AIP-Nonce": nonce,
        "X-AIP-Signature-256": sign_request(
            method=method,
            path=path,
            timestamp=timestamp,
            nonce=nonce,
            raw_body=raw_body,
            secret=secret,
        ),
        "Idempotency-Key": idempotency_key,
    }
