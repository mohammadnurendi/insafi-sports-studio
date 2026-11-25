import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!body.includes('"unhandled":true') || !body.includes('"message":"HTTPError"')) {
    return response;
  }

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return errorResponse(500);
}

const errorResponse = (status: 500 | 503) =>
  new Response(renderErrorPage(status), {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", ...(status === 503 ? { "retry-after": "60" } : {}) },
  });

// Every response of the app. Headers a handler already chose (e.g. a preview's no-referrer) are kept.
const SECURITY_HEADERS: Record<string, string> = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "DENY",
};
// Published content shows up within ~10 s on the server; browsers may keep a page this long.
const HTML_CACHE = "public, max-age=60";

function withHeaders(response: Response): Response {
  let headers: Headers;
  try {
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) if (!response.headers.has(name)) response.headers.set(name, value);
    headers = response.headers;
  } catch {
    // Immutable headers (e.g. a fetched response): copy into a new response.
    headers = new Headers(response.headers);
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) if (!headers.has(name)) headers.set(name, value);
    response = new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  }
  if (!headers.has("cache-control") && (headers.get("content-type") ?? "").includes("text/html"))
    headers.set("cache-control", response.ok ? HTML_CACHE : "no-store");
  return response;
}

// Prices for the internal calculator (/kalkulator), from the same content copy the pages use.
async function calculatorPrices(): Promise<Response> {
  const { contentCache } = await import("./server/content.server.ts");
  const json = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow, noarchive" };
  try {
    const { content, stale } = await contentCache.get();
    return new Response(JSON.stringify({ pricing: content.pricing, stale }), { headers: json });
  } catch {
    return new Response(JSON.stringify({ error: "unavailable" }), { status: 503, headers: json });
  }
}

// Uploaded photos live on the backend. In production nginx serves them from disk before the request gets here;
// this only covers running the website alone (npm run start) next to a local backend.
const MEDIA = /^\/media\/[a-f0-9]{16}\/\d{2,4}\.(webp|avif)$/;
async function proxyMedia(pathname: string): Promise<Response> {
  const origin = (process.env.API_ORIGIN || "http://127.0.0.1:3200").replace(/\/+$/, "");
  try {
    const upstream = await fetch(`${origin}${pathname}`, { signal: AbortSignal.timeout(10_000) });
    if (!upstream.ok) return new Response("Not found", { status: 404 });
    return new Response(upstream.body, {
      headers: {
        "content-type": upstream.headers.get("content-type") ?? "application/octet-stream",
        "cache-control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Unavailable", { status: 503 });
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const { pathname } = new URL(request.url);
      if (request.method === "GET" || request.method === "HEAD") {
        if (pathname === "/kalkulator/harga.json") return withHeaders(await calculatorPrices());
        if (MEDIA.test(pathname)) return withHeaders(await proxyMedia(pathname));
      }
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return withHeaders(await normalizeCatastrophicSsrResponse(response));
    } catch (error) {
      console.error(error);
      return withHeaders(errorResponse(500));
    }
  },
};
