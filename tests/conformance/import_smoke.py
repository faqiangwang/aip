from __future__ import annotations

import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "sdks" / "python"))

import aip  # noqa: E402


EXPECTED_EXPORTS = [
    "AIPAgent",
    "NonceStore",
    "build_signature_base_string",
    "build_websocket_url",
    "create_heartbeat_event",
    "create_signed_headers",
    "decode_event_frame",
    "encode_event_frame",
    "sign_request",
    "transition_task",
    "validate_agent_card",
    "validate_event_envelope",
    "validate_message",
    "validate_task",
    "verify_signed_request",
    "verify_signature",
]


for export_name in EXPECTED_EXPORTS:
    assert hasattr(aip, export_name), f"{export_name} should be exported"


print(
    json.dumps(
        {
            "implementation": "aip-python-import-smoke",
            "aip_version": "0.1",
            "passed": len(EXPECTED_EXPORTS),
            "failed": 0,
        },
        indent=2,
    )
)

