export function sendJson(response, statusCode, payload, headers = {}) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...headers
  });
  response.end(JSON.stringify(payload, null, 2));
}

export function aipError(code, message, retryable = false, details = {}) {
  return {
    error: {
      code,
      message,
      details,
      retryable
    }
  };
}

export function routePath(request) {
  const parsed = new URL(request.url, `http://${request.headers.host || "127.0.0.1"}`);
  return `${parsed.pathname}${parsed.search}`;
}

export function requestPath(request) {
  return new URL(request.url, `http://${request.headers.host || "127.0.0.1"}`).pathname;
}

export function parseJson(rawBody) {
  try {
    return JSON.parse(rawBody);
  } catch {
    const error = new Error("Request body must be valid JSON.");
    error.status = 400;
    error.code = "invalid_json";
    throw error;
  }
}

export function requireJsonRequest(request) {
  const contentType = request.headers["content-type"] || "";

  if (!contentType.toLowerCase().includes("application/json")) {
    const error = new Error("Content-Type must be application/json.");
    error.status = 415;
    error.code = "invalid_request";
    throw error;
  }
}

export async function readBody(request, maxBodyBytes) {
  return new Promise((resolve, reject) => {
    let body = "";
    let size = 0;
    request.setEncoding("utf8");

    request.on("data", (chunk) => {
      size += Buffer.byteLength(chunk);
      if (size > maxBodyBytes) {
        reject(Object.assign(new Error("Request body is too large."), { code: "payload_too_large" }));
        request.destroy();
        return;
      }
      body += chunk;
    });

    request.on("end", () => resolve(body));
    request.on("error", reject);
  });
}
