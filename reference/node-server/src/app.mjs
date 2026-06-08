import crypto from "node:crypto";
import http from "node:http";
import { NonceStore, transitionTask, verifySignedRequest } from "../../../sdks/js/src/index.js";
import { aipError, parseJson, readBody, requestPath, requireJsonRequest, routePath, sendJson } from "./http-utils.mjs";
import { loadSchemas } from "./schemas.mjs";
import { RateLimiter } from "./rate-limit.mjs";
import { JsonFileStore } from "./storage.mjs";

export function createApp({ config, agentCard }) {
  const store = new JsonFileStore({ dataDir: config.dataDir });
  const nonceStore = new NonceStore({ ttlSeconds: config.nonceTtlSeconds });
  const rateLimiter = new RateLimiter({
    windowMs: config.rateLimitWindowMs,
    max: config.rateLimitMax
  });
  const schemas = loadSchemas(config.root);

  async function audit(request, responseStatus, event) {
    await store.appendAudit({
      at: new Date().toISOString(),
      request_id: event.request_id,
      method: request.method,
      path: requestPath(request),
      status: responseStatus,
      remote: request.socket.remoteAddress,
      key_id: event.key_id,
      action: event.action,
      resource: event.resource,
      result: event.result,
      error_code: event.error_code,
      trace_id: event.trace_id
    });
  }

  function rateLimit(request) {
    const keyId = request.headers["x-aip-key-id"] || "anonymous";
    const key = `${request.socket.remoteAddress}:${keyId}`;
    return rateLimiter.check(key);
  }

  function verifyAuth(request, rawBody) {
    const requestId = request.headers["x-request-id"] || `req_${crypto.randomUUID()}`;
    const keyId = request.headers["x-aip-key-id"];

    if (request.headers.authorization !== `Bearer ${config.apiKey}`) {
      return {
        ok: false,
        requestId,
        status: 401,
        keyId,
        body: aipError("unauthorized", "Invalid bearer token.")
      };
    }

    if (keyId !== config.keyId) {
      return {
        ok: false,
        requestId,
        status: 401,
        keyId,
        body: aipError("unauthorized", "Invalid AIP key id.")
      };
    }

    const verification = verifySignedRequest({
      method: request.method,
      path: routePath(request),
      headers: request.headers,
      rawBody,
      secret: config.secret,
      nonceStore,
      windowSeconds: config.signatureWindowSeconds
    });

    if (!verification.ok) {
      return {
        ok: false,
        requestId,
        status: 401,
        keyId,
        body: aipError(verification.code, verification.message)
      };
    }

    return {
      ok: true,
      requestId,
      keyId
    };
  }

  function validate(schemaName, payload) {
    schemas.validator.validate(payload, schemas.registry[schemaName]);
  }

  function sha256(rawBody) {
    return crypto.createHash("sha256").update(rawBody).digest("hex");
  }

  async function resolveIdempotency(request, rawBody, keyId) {
    const idempotencyKey = request.headers["idempotency-key"];

    if (!idempotencyKey) {
      const error = new Error("Idempotency-Key is required for this endpoint.");
      error.status = 400;
      error.code = "invalid_request";
      throw error;
    }

    const recordKey = sha256([
      keyId,
      request.method.toUpperCase(),
      routePath(request),
      idempotencyKey
    ].join("\n"));
    const bodySha256 = sha256(rawBody);
    const reservation = await store.reserveIdempotencyRecord(recordKey, {
      idempotency_key: idempotencyKey,
      method: request.method.toUpperCase(),
      path: routePath(request),
      key_id: keyId,
      body_sha256: bodySha256,
      created_at: new Date().toISOString()
    });
    const existing = reservation.record;

    if (!reservation.reserved) {
      if (existing.body_sha256 !== bodySha256) {
        const error = new Error("Idempotency-Key was already used with a different request body.");
        error.status = 409;
        error.code = "conflict";
        throw error;
      }

      if (!existing.response) {
        const error = new Error("Idempotency-Key is already processing.");
        error.status = 409;
        error.code = "conflict";
        throw error;
      }

      return {
        replay: true,
        record: existing
      };
    }

    return {
      replay: false,
      recordKey,
      record: existing
    };
  }

  function messageReply(message) {
    const text = message.content
      .filter((part) => part.type === "text/plain")
      .map((part) => part.text)
      .join("\n");

    return {
      message_id: `msg_${crypto.randomUUID()}`,
      conversation_id: message.conversation_id,
      role: "agent",
      content: [
        {
          type: "text/plain",
          text: `Reference Server received: ${text}`
        }
      ],
      metadata: {
        reference_server: "node",
        generated_at: new Date().toISOString()
      }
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

  async function handleSignedRequest(request, response, rawBody, action, handler, options = {}) {
    const limited = rateLimit(request);
    const rateHeaders = {
      "X-RateLimit-Limit": String(limited.limit),
      "X-RateLimit-Remaining": String(limited.remaining),
      "X-RateLimit-Reset": new Date(limited.resetAt).toISOString()
    };

    if (!limited.allowed) {
      const requestId = request.headers["x-request-id"] || `req_${crypto.randomUUID()}`;
      await audit(request, 429, {
        request_id: requestId,
        action,
        result: "blocked",
        error_code: "rate_limit_exceeded"
      });
      sendJson(response, 429, aipError("rate_limit_exceeded", "Rate limit exceeded.", true), rateHeaders);
      return;
    }

    const auth = verifyAuth(request, rawBody);
    if (!auth.ok) {
      await audit(request, auth.status, {
        request_id: auth.requestId,
        key_id: auth.keyId,
        action,
        result: "denied",
        error_code: auth.body.error.code
      });
      sendJson(response, auth.status, auth.body, rateHeaders);
      return;
    }

    try {
      if (options.requireJson) {
        requireJsonRequest(request);
      }

      const idempotency = options.requireIdempotency
        ? await resolveIdempotency(request, rawBody, auth.keyId)
        : null;

      if (idempotency?.replay) {
        await audit(request, idempotency.record.response.status, {
          request_id: auth.requestId,
          key_id: auth.keyId,
          action,
          resource: idempotency.record.resource,
          result: "replayed",
          trace_id: idempotency.record.trace_id
        });
        sendJson(response, idempotency.record.response.status, idempotency.record.response.body, {
          ...rateHeaders,
          "X-Request-Id": auth.requestId,
          "X-Idempotent-Replay": "true"
        });
        return;
      }

      const result = await handler(auth.requestId, auth.keyId);

      if (idempotency) {
        await store.completeIdempotencyRecord(idempotency.recordKey, {
          ...idempotency.record,
          status: "completed",
          completed_at: new Date().toISOString(),
          resource: result.resource,
          trace_id: result.trace_id,
          response: {
            status: result.status,
            body: result.body
          }
        });
      }

      await audit(request, result.status, {
        request_id: auth.requestId,
        key_id: auth.keyId,
        action,
        resource: result.resource,
        result: "ok",
        trace_id: result.trace_id
      });
      sendJson(response, result.status, result.body, {
        ...rateHeaders,
        "X-Request-Id": auth.requestId
      });
    } catch (error) {
      const status = error.status || 400;
      const code = error.code || "invalid_payload";
      await audit(request, status, {
        request_id: auth.requestId,
        key_id: auth.keyId,
        action,
        result: "error",
        error_code: code
      });
      sendJson(response, status, aipError(code, error.message || "Invalid request."), {
        ...rateHeaders,
        "X-Request-Id": auth.requestId
      });
    }
  }

  async function handler(request, response) {
    const path = requestPath(request);

    if (request.method === "GET" && path === "/healthz") {
      sendJson(response, 200, { status: "ok" });
      return;
    }

    if (request.method === "GET" && path === "/readyz") {
      try {
        await store.init();
        sendJson(response, 200, { status: "ready" });
      } catch (error) {
        sendJson(response, 503, aipError("internal_error", error.message, true));
      }
      return;
    }

    if (request.method === "GET" && path === "/.well-known/aip-agent.json") {
      sendJson(response, 200, agentCard);
      return;
    }

    let rawBody = "";
    try {
      rawBody = request.method === "GET" ? "" : await readBody(request, config.maxBodyBytes);
    } catch (error) {
      sendJson(response, 413, aipError("invalid_request", error.message));
      return;
    }

    if (request.method === "POST" && path === "/aip/v1/events") {
      await handleSignedRequest(request, response, rawBody, "event.create", async (requestId, keyId) => {
        const event = parseJson(rawBody);
        validate("event-envelope.schema.json", event);

        if (event.type === "message.created") {
          validate("message.schema.json", event.payload);
          return {
            status: 200,
            body: messageReply(event.payload),
            resource: event.event_id,
            trace_id: event.trace_id
          };
        }

        return {
          status: 202,
          body: {
            accepted: true,
            request_id: requestId,
            key_id: keyId,
            event_id: event.event_id
          },
          resource: event.event_id,
          trace_id: event.trace_id
        };
      }, { requireJson: true, requireIdempotency: true });
      return;
    }

    if (request.method === "POST" && path === "/aip/v1/messages") {
      await handleSignedRequest(request, response, rawBody, "message.create", async () => {
        const message = parseJson(rawBody);
        validate("message.schema.json", message);
        return {
          status: 200,
          body: messageReply(message),
          resource: message.message_id
        };
      }, { requireJson: true, requireIdempotency: true });
      return;
    }

    if (request.method === "POST" && path === "/aip/v1/tasks") {
      await handleSignedRequest(request, response, rawBody, "task.create", async () => {
        const task = makeTask(parseJson(rawBody));
        validate("task.schema.json", task);
        await store.putTask(task);
        return {
          status: 202,
          body: task,
          resource: task.task_id
        };
      }, { requireJson: true, requireIdempotency: true });
      return;
    }

    const taskMatch = path.match(/^\/aip\/v1\/tasks\/([^/]+)$/);
    if (request.method === "GET" && taskMatch) {
      await handleSignedRequest(request, response, rawBody, "task.read", async () => {
        const task = await store.getTask(taskMatch[1]);
        if (!task) {
          const error = new Error("Task not found.");
          error.status = 404;
          error.code = "not_found";
          throw error;
        }

        return {
          status: 200,
          body: task,
          resource: task.task_id
        };
      });
      return;
    }

    const cancelMatch = path.match(/^\/aip\/v1\/tasks\/([^/]+)\/cancel$/);
    if (request.method === "POST" && cancelMatch) {
      await handleSignedRequest(request, response, rawBody, "task.cancel", async () => {
        const task = await store.getTask(cancelMatch[1]);
        if (!task) {
          const error = new Error("Task not found.");
          error.status = 404;
          error.code = "not_found";
          throw error;
        }

        const cancelled = transitionTask(task, "cancelled");
        await store.putTask(cancelled);
        return {
          status: 202,
          body: cancelled,
          resource: cancelled.task_id
        };
      }, { requireJson: true, requireIdempotency: true });
      return;
    }

    sendJson(response, 404, aipError("not_found", "Route not found."));
  }

  async function init() {
    await store.init();
    validate("agent-card.schema.json", agentCard);
  }

  return {
    init,
    handler,
    server: http.createServer((request, response) => {
      handler(request, response).catch((error) => {
        sendJson(response, 500, aipError("internal_error", error.message, true));
      });
    })
  };
}
