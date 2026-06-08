import http from "node:http";
import { AIPAgent, NonceStore, validateEventEnvelope, verifySignedRequest } from "../../sdks/js/src/index.js";
import agentCard from "./agent-card.json" with { type: "json" };

const apiKey = process.env.AIP_API_KEY || "dev_api_key";
const secret = process.env.AIP_SECRET || "dev_secret";
const port = Number(process.env.PORT || 8787);
const nonceStore = new NonceStore();
const agent = new AIPAgent({ agentCard });

agent.onMessage(async (message, ctx) => {
  const text = message.content
    .filter((part) => part.type === "text/plain")
    .map((part) => part.text)
    .join("\n");

  return ctx.replyText(`Webhook Echo: ${text}`);
});

function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.setEncoding("utf8");
    request.on("data", (chunk) => {
      body += chunk;
    });
    request.on("end", () => resolve(body));
    request.on("error", reject);
  });
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json"
  });
  response.end(JSON.stringify(payload, null, 2));
}

const server = http.createServer(async (request, response) => {
  if (request.method === "GET" && request.url === "/.well-known/aip-agent.json") {
    sendJson(response, 200, agentCard);
    return;
  }

  if (request.method !== "POST" || request.url !== "/aip/v1/events") {
    sendJson(response, 404, {
      error: {
        code: "not_found",
        message: "Route not found.",
        retryable: false
      }
    });
    return;
  }

  const rawBody = await readBody(request);

  if (request.headers.authorization !== `Bearer ${apiKey}`) {
    sendJson(response, 401, {
      error: {
        code: "unauthorized",
        message: "Invalid bearer token.",
        retryable: false
      }
    });
    return;
  }

  const verification = verifySignedRequest({
    method: request.method,
    path: request.url,
    headers: request.headers,
    rawBody,
    secret,
    nonceStore
  });

  if (!verification.ok) {
    sendJson(response, 401, {
      error: {
        code: verification.code,
        message: verification.message,
        retryable: false
      }
    });
    return;
  }

  let event;

  try {
    event = JSON.parse(rawBody);
    validateEventEnvelope(event);
  } catch (error) {
    sendJson(response, 400, {
      error: {
        code: "invalid_payload",
        message: error.message,
        retryable: false
      }
    });
    return;
  }

  const result = await agent.handleEvent(event);

  if (!result) {
    sendJson(response, 202, {
      accepted: true
    });
    return;
  }

  sendJson(response, 200, result);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`AIP webhook agent listening on http://127.0.0.1:${port}`);
});

