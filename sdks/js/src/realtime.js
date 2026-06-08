export function encodeEventFrame(event) {
  return JSON.stringify(event);
}

export function decodeEventFrame(frame) {
  const event = JSON.parse(frame);

  if (!event || typeof event !== "object" || Array.isArray(event)) {
    throw new Error("AIP WebSocket frame must decode to an event object");
  }

  if (event.aip_version !== "0.1") {
    throw new Error("AIP WebSocket frame requires aip_version 0.1");
  }

  if (!event.type || !event.event_id || !event.source || !event.created_at || !event.payload) {
    throw new Error("AIP WebSocket frame is missing required Event Envelope fields");
  }

  return event;
}

export function createHeartbeatEvent({ agentId, eventId, now = new Date().toISOString(), status = "online" }) {
  return {
    aip_version: "0.1",
    type: "agent.heartbeat",
    event_id: eventId,
    source: {
      type: "agent",
      id: agentId
    },
    created_at: now,
    payload: {
      status
    }
  };
}

export function buildWebSocketUrl({ baseUrl, agentId, lastEventId }) {
  const url = new URL(baseUrl);
  url.searchParams.set("agent_id", agentId);

  if (lastEventId) {
    url.searchParams.set("last_event_id", lastEventId);
  }

  return url.toString();
}

