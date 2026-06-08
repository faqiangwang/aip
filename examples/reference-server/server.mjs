import http from "node:http";
import crypto from "node:crypto";
import {
  AIPAgent,
  NonceStore,
  transitionTask,
  validateEventEnvelope,
  validateMessage,
  validateTask,
  verifySignedRequest
} from "../../sdks/js/src/index.js";
import agentCard from "./agent-card.json" with { type: "json" };

const apiKey = process.env.AIP_API_KEY || "dev_api_key";
const secret = process.env.AIP_SECRET || "dev_secret";
const port = Number(process.env.PORT || 8790);
const nonceStore = new NonceStore();
const tasks = new Map();
const agent = new AIPAgent({ agentCard });

agent.onMessage(async (message, ctx) => {
  const text = message.content
    .filter((part) => part.type === "text/plain")
    .map((part) => part.text)
    .join("\n");

  return ctx.replyText(`Reference Echo: ${text}`);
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

function aipError(code, message, retryable = false, details = {}) {
  return {
    error: {
      code,
      message,
      details,
      retryable
    }
  };
}

function requestPath(request) {
  return new URL(request.url, `http://${request.headers.host}`).pathname;
}

function routePath(request) {
  const parsed = new URL(request.url, `http://${request.headers.host}`);
  return `${parsed.pathname}${parsed.search}`;
}

function verifyAuth(request, rawBody) {
  if (request.headers.authorization !== `Bearer ${apiKey}`) {
    return {
      ok: false,
      status: 401,
      body: aipError("unauthorized", "Invalid bearer token.")
    };
  }

  const verification = verifySignedRequest({
    method: request.method,
    path: routePath(request),
    headers: request.headers,
    rawBody,
    secret,
    nonceStore
  });

  if (!verification.ok) {
    return {
      ok: false,
      status: 401,
      body: aipError(verification.code, verification.message)
    };
  }

  return {
    ok: true
  };
}

function makeTask(inputTask) {
  const now = new Date().toISOString();
  return {
    ...inputTask,
    task_id: inputTask.task_id || `task_${crypto.randomUUID()}`,
    status: inputTask.status || "created",
    created_at: inputTask.created_at || now,
    updated_at: inputTask.updated_at || now,
    assigned_to: inputTask.assigned_to || {
      type: "agent",
      id: agentCard.agent_id
    }
  };
}

async function handlePostEvent(request, response, rawBody) {
  const auth = verifyAuth(request, rawBody);
  if (!auth.ok) {
    sendJson(response, auth.status, auth.body);
    return;
  }

  let event;

  try {
    event = JSON.parse(rawBody);
    validateEventEnvelope(event);
  } catch (error) {
    sendJson(response, 400, aipError("invalid_payload", error.message));
    return;
  }

  const result = await agent.handleEvent(event);
  sendJson(response, result ? 200 : 202, result || { accepted: true });
}

async function handlePostMessage(request, response, rawBody) {
  const auth = verifyAuth(request, rawBody);
  if (!auth.ok) {
    sendJson(response, auth.status, auth.body);
    return;
  }

  let message;

  try {
    message = JSON.parse(rawBody);
    validateMessage(message);
  } catch (error) {
    sendJson(response, 400, aipError("invalid_payload", error.message));
    return;
  }

  const result = await agent.handleEvent({
    aip_version: "0.1",
    type: "message.created",
    event_id: `evt_${crypto.randomUUID()}`,
    source: {
      type: message.role === "user" ? "user" : "agent",
      id: "principal_reference"
    },
    target: {
      type: "agent",
      id: agentCard.agent_id
    },
    created_at: new Date().toISOString(),
    payload: message
  });

  sendJson(response, 200, result);
}

function handlePostTask(request, response, rawBody) {
  const auth = verifyAuth(request, rawBody);
  if (!auth.ok) {
    sendJson(response, auth.status, auth.body);
    return;
  }

  let task;

  try {
    task = makeTask(JSON.parse(rawBody));
    validateTask(task);
  } catch (error) {
    sendJson(response, 400, aipError("invalid_payload", error.message));
    return;
  }

  tasks.set(task.task_id, task);
  sendJson(response, 202, task);
}

function handleGetTask(request, response, taskId) {
  const task = tasks.get(taskId);

  if (!task) {
    sendJson(response, 404, aipError("not_found", "Task not found."));
    return;
  }

  sendJson(response, 200, task);
}

function handleCancelTask(request, response, taskId, rawBody) {
  const auth = verifyAuth(request, rawBody);
  if (!auth.ok) {
    sendJson(response, auth.status, auth.body);
    return;
  }

  const task = tasks.get(taskId);

  if (!task) {
    sendJson(response, 404, aipError("not_found", "Task not found."));
    return;
  }

  try {
    const cancelled = transitionTask(task, "cancelled");
    tasks.set(taskId, cancelled);
    sendJson(response, 202, cancelled);
  } catch (error) {
    sendJson(response, 409, aipError("conflict", error.message));
  }
}

const server = http.createServer(async (request, response) => {
  const path = requestPath(request);
  const rawBody = request.method === "GET" ? "" : await readBody(request);

  if (request.method === "GET" && path === "/.well-known/aip-agent.json") {
    sendJson(response, 200, agentCard);
    return;
  }

  if (request.method === "POST" && path === "/aip/v1/events") {
    await handlePostEvent(request, response, rawBody);
    return;
  }

  if (request.method === "POST" && path === "/aip/v1/messages") {
    await handlePostMessage(request, response, rawBody);
    return;
  }

  if (request.method === "POST" && path === "/aip/v1/tasks") {
    handlePostTask(request, response, rawBody);
    return;
  }

  const taskMatch = path.match(/^\/aip\/v1\/tasks\/([^/]+)$/);
  if (request.method === "GET" && taskMatch) {
    handleGetTask(request, response, taskMatch[1]);
    return;
  }

  const cancelMatch = path.match(/^\/aip\/v1\/tasks\/([^/]+)\/cancel$/);
  if (request.method === "POST" && cancelMatch) {
    handleCancelTask(request, response, cancelMatch[1], rawBody);
    return;
  }

  sendJson(response, 404, aipError("not_found", "Route not found."));
});

server.listen(port, "127.0.0.1", () => {
  console.log(`AIP reference server listening on http://127.0.0.1:${port}`);
});

