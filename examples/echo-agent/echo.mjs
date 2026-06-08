import { AIPAgent } from "../../sdks/js/src/index.js";
import agentCard from "./agent-card.json" with { type: "json" };

const agent = new AIPAgent({ agentCard });

agent.onMessage(async (message, ctx) => {
  const text = message.content
    .filter((part) => part.type === "text/plain")
    .map((part) => part.text)
    .join("\n");

  return ctx.replyText(`Echo: ${text}`);
});

const event = {
  aip_version: "0.1",
  type: "message.created",
  event_id: "evt_example",
  source: {
    type: "user",
    id: "user_example"
  },
  target: {
    type: "agent",
    id: agentCard.agent_id
  },
  created_at: new Date().toISOString(),
  payload: {
    message_id: "msg_example",
    conversation_id: "conv_example",
    role: "user",
    content: [
      {
        type: "text/plain",
        text: "Hello AIP"
      }
    ]
  }
};

const response = await agent.handleEvent(event);
console.log(JSON.stringify(response, null, 2));

