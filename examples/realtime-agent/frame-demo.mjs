import {
  buildWebSocketUrl,
  createHeartbeatEvent,
  decodeEventFrame,
  encodeEventFrame
} from "../../sdks/js/src/index.js";

const url = buildWebSocketUrl({
  baseUrl: "wss://platform.example.com/aip/v1/ws",
  agentId: "agent_realtime_001",
  lastEventId: "evt_previous"
});

const heartbeat = createHeartbeatEvent({
  agentId: "agent_realtime_001",
  eventId: "evt_heartbeat_example",
  now: "2026-04-26T10:30:00Z"
});

const frame = encodeEventFrame(heartbeat);
const decoded = decodeEventFrame(frame);

console.log(JSON.stringify({ url, frame, decoded }, null, 2));

