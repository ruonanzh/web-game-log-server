import express from "express";
import { mkdir, appendFile } from "node:fs/promises";
import net from "node:net";
import path from "node:path";

async function isPortAvailable(port: number): Promise<boolean> {
  return await new Promise((resolve) => {
    const server = net.createServer();

    server.once("error", () => {
      resolve(false);
    });

    server.once("listening", () => {
      server.close(() => resolve(true));
    });

    server.listen(port, "127.0.0.1");
  });
}

async function findAvailablePort(startPort: number, attempts = 20): Promise<number> {
  for (let offset = 0; offset < attempts; offset += 1) {
    const candidate = startPort + offset;
    if (await isPortAvailable(candidate)) {
      return candidate;
    }
  }

  throw new Error(`no_available_port_from_${startPort}`);
}

const app = express();

app.use((request, response, next) => {
  response.setHeader("Access-Control-Allow-Origin", "*");
  response.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (request.method === "OPTIONS") {
    response.status(204).end();
    return;
  }

  next();
});

app.use(express.json({ limit: "2mb" }));

const repoRoot = process.env.LOG_REPO_ROOT ? path.resolve(process.env.LOG_REPO_ROOT) : process.cwd();
const debugLogRoot = path.join(repoRoot, "output", "debug");
const preferredPort = Number(process.env.PORT ?? 3002);

app.get("/health", (_request, response) => {
  response.json({
    ok: true,
    repoRoot,
    debugLogRoot
  });
});

app.post("/debug/log", async (request, response) => {
  const sessionId = typeof request.body?.sessionId === "string" ? request.body.sessionId : "";
  const records = Array.isArray(request.body?.records)
    ? request.body.records
    : Array.isArray(request.body?.entries)
      ? request.body.entries
      : [];

  if (sessionId.length === 0 || records.length === 0) {
    response.status(400).json({ ok: false, error: "invalid_payload" });
    return;
  }

  const safeSessionId = sessionId.replace(/[^a-zA-Z0-9-_]/g, "_");
  const logFile = path.join(debugLogRoot, `${safeSessionId}.jsonl`);

  try {
    await mkdir(debugLogRoot, { recursive: true });
    await appendFile(logFile, records.map((record: unknown) => JSON.stringify(record)).join("\n") + "\n", "utf8");
    response.json({ ok: true, logFile });
  } catch (error) {
    response.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : "write_failed"
    });
  }
});

void mkdir(debugLogRoot, { recursive: true }).then(async () => {
  const port = await findAvailablePort(preferredPort);

  app.listen(port, "127.0.0.1", () => {
    console.log(`log server listening on http://127.0.0.1:${port}`);
    console.log(`preferred port: ${preferredPort}`);
    console.log(`active port: ${port}`);
    console.log(`debug logs: ${debugLogRoot}`);
  });
});
