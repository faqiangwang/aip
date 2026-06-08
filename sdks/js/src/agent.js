import crypto from "node:crypto";

export class AIPAgent {
  constructor({ agentCard }) {
    if (!agentCard?.agent_id) {
      throw new Error("agentCard.agent_id is required");
    }

    this.agentCard = agentCard;
    this.handlers = new Map();
  }

  onMessage(handler) {
    this.handlers.set("message.created", handler);
  }

  async handleEvent(event) {
    const handler = this.handlers.get(event.type);

    if (!handler) {
      return null;
    }

    return handler(event.payload, {
      event,
      agentCard: this.agentCard,
      replyText: (text) => ({
        message_id: `msg_${crypto.randomUUID()}`,
        conversation_id: event.payload.conversation_id,
        role: "agent",
        content: [
          {
            type: "text/plain",
            text
          }
        ]
      })
    });
  }
}

