// Server-only. The one place the website talks to the backend. Never imported by browser code (only through the
// server function handler in src/lib/content.functions.ts, which the bundler strips from the client).
import { resolve } from "node:path";
import { parsePublicContent, type PublicContent } from "../lib/content-schema.ts";
import { createContentCache } from "./content-cache.ts";

// Default: the backend on the same machine (it listens on 127.0.0.1 only). Never sent to the browser.
const API_ORIGIN = (process.env.API_ORIGIN || "http://127.0.0.1:3200").replace(/\/+$/, "");
if (!/^https?:\/\/[^/?#]+$/.test(API_ORIGIN)) throw new Error("API_ORIGIN must be an origin like http://127.0.0.1:3200");

export const contentCache = createContentCache({
  origin: API_ORIGIN,
  file: resolve(process.env.CONTENT_CACHE_FILE || ".cache/content.json"),
});

/** Drafts for a super admin's preview. Null when the token is not valid (the page then renders normally). */
export const fetchPreviewContent = async (token: string): Promise<PublicContent | null> => {
  try {
    const response = await fetch(`${API_ORIGIN}/api/public/content/preview`, {
      headers: { accept: "application/json", "x-preview-token": token }, // a header, never the URL: stays out of logs
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) return null;
    const parsed = parsePublicContent(await response.json());
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
};
