import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.mjs";
import { loadConfig } from "./config.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../../..");
const agentCard = JSON.parse(fs.readFileSync(path.join(root, "reference", "node-server", "agent-card.json"), "utf8"));
const config = loadConfig();
const app = createApp({ config, agentCard });

await app.init();

app.server.requestTimeout = config.requestTimeoutMs;
app.server.headersTimeout = config.headersTimeoutMs;
app.server.keepAliveTimeout = config.keepAliveTimeoutMs;

app.server.listen(config.port, config.host, () => {
  console.log(`AIP production reference server listening on http://${config.host}:${config.port}`);
});

function shutdown(signal) {
  console.log(`Received ${signal}, shutting down.`);
  const timer = setTimeout(() => {
    console.error("Shutdown timed out; exiting.");
    process.exit(1);
  }, config.shutdownTimeoutMs);
  timer.unref();

  app.server.close(() => {
    clearTimeout(timer);
    process.exit(0);
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
