export interface Env {
  APP_ORIGIN: string;
  APP_ENV: string;
  REALTIME_HUB: DurableObjectNamespace;
  DB: D1Database;
}

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8" },
});

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/health") {
      return json({ ok: true, service: "multdesk-api", environment: env.APP_ENV, timestamp: new Date().toISOString() });
    }
    if (request.method === "OPTIONS") {
      if (request.headers.get("Origin") !== env.APP_ORIGIN) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: {
        "Access-Control-Allow-Origin": env.APP_ORIGIN,
        "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
        "Access-Control-Allow-Headers": "Authorization,Content-Type",
        "Access-Control-Max-Age": "86400", "Vary": "Origin",
      }});
    }
    return json({ error: "not_found" }, 404);
  },
};

export class RealtimeHub {
  constructor(private readonly state: DurableObjectState, private readonly env: Env) {}
  async fetch(_request: Request): Promise<Response> {
    // Intentionally closed until tenant authentication and WebSocket authorization exist.
    return json({ error: "realtime_not_configured" }, 501);
  }
}
