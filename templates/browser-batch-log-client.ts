export type DebugLogRecord = Record<string, unknown>;

export type DebugLogClientOptions = {
  endpoint?: string;
  sessionId: string;
  enabled: boolean;
  flushThreshold?: number;
  defaultPort?: number;
};

export function isLogEnabledFromUrl(paramName = "enablelog"): boolean {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get(paramName);

  if (raw === null) {
    return false;
  }

  const normalized = raw.trim().toLowerCase();
  return normalized === "" || normalized === "1" || normalized === "true" || normalized === "yes" || normalized === "on";
}

export function resolveLogServerEndpoint(defaultPort = 3002): string {
  const params = new URLSearchParams(window.location.search);
  const rawPort = params.get("logport");
  const parsedPort = rawPort === null ? Number.NaN : Number(rawPort);
  const port = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : defaultPort;
  return `http://127.0.0.1:${port}/debug/log`;
}

export class BrowserBatchLogClient {
  private readonly endpoint: string;
  private readonly sessionId: string;
  private readonly enabled: boolean;
  private readonly flushThreshold: number;
  private readonly buffer: DebugLogRecord[] = [];
  private flushInFlight = false;

  constructor(options: DebugLogClientOptions) {
    this.endpoint = options.endpoint ?? resolveLogServerEndpoint(options.defaultPort ?? 3002);
    this.sessionId = options.sessionId;
    this.enabled = options.enabled;
    this.flushThreshold = options.flushThreshold ?? 15;
  }

  push(record: DebugLogRecord): void {
    if (this.enabled === false) {
      return;
    }

    this.buffer.push(record);

    if (this.buffer.length >= this.flushThreshold) {
      this.flush(false);
    }
  }

  flush(force: boolean): void {
    if (this.enabled === false) {
      return;
    }

    if (this.flushInFlight || this.buffer.length === 0) {
      return;
    }

    const records = this.buffer.splice(0, this.buffer.length);
    this.flushInFlight = true;

    fetch(this.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      keepalive: force,
      body: JSON.stringify({
        sessionId: this.sessionId,
        entries: records
      })
    })
      .catch(() => {
        this.buffer.unshift(...records);
      })
      .finally(() => {
        this.flushInFlight = false;

        if (this.buffer.length > 0 && force === false) {
          this.flush(false);
        }
      });
  }
}
