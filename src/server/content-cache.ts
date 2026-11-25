// Server-only: the website's copy of GET /api/public/content.
// - Memory first; the backend is asked again at most once per `minIntervalMs` (10 s), with If-None-Match (304 = keep).
// - Every good response is also written to disk, so a restart with the backend down still serves the last copy.
// - A failing backend or an unknown response shape never replaces a good copy.
// - With no copy at all (first start, backend down) callers get ContentUnavailableError -> a clear 503 page.
// No `@/` imports: loaded directly by `node --test`.
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { parsePublicContent, type PublicContent } from "../lib/content-schema.ts";

export class ContentUnavailableError extends Error {
  constructor() {
    super("Website content is unavailable");
    this.name = "ContentUnavailableError";
  }
}

type Options = {
  origin: string;
  file: string;
  fetchImpl?: typeof fetch;
  now?: () => number;
  minIntervalMs?: number;
  timeoutMs?: number;
  log?: (message: string) => void;
};

type Entry = { content: PublicContent; etag: string | null };

export const createContentCache = ({
  origin,
  file,
  fetchImpl = fetch,
  now = Date.now,
  minIntervalMs = 10_000,
  timeoutMs = 5_000,
  log = (m) => console.warn(m),
}: Options) => {
  let entry: Entry | null = null;
  let checkedAt = -Infinity;
  let lastFetchFailed = false;
  let inFlight: Promise<void> | null = null;
  let diskTried = false;
  const url = `${origin.replace(/\/+$/, "")}/api/public/content`;

  const loadDisk = async () => {
    diskTried = true;
    try {
      const saved = JSON.parse(await readFile(file, "utf8")) as { etag?: unknown; content?: unknown };
      const parsed = parsePublicContent(saved.content);
      if (parsed.success) entry = { content: parsed.data, etag: typeof saved.etag === "string" ? saved.etag : null };
      else log("content cache: disk copy has an unknown shape, ignored");
    } catch {
      /* no copy yet */
    }
  };

  const saveDisk = async (value: Entry) => {
    try {
      await mkdir(dirname(file), { recursive: true });
      const tmp = `${file}.${process.pid}.tmp`;
      await writeFile(tmp, JSON.stringify({ etag: value.etag, savedAt: new Date(now()).toISOString(), content: value.content }));
      await rename(tmp, file); // atomic: a crash never leaves half a file
    } catch (error) {
      log(`content cache: could not write the disk copy (${(error as Error).message})`);
    }
  };

  const revalidate = async () => {
    checkedAt = now();
    try {
      // No cookies, no credentials: the public endpoint is the same for everyone.
      const response = await fetchImpl(url, {
        headers: { accept: "application/json", ...(entry?.etag ? { "if-none-match": entry.etag } : {}) },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (response.status === 304 && entry) {
        lastFetchFailed = false;
        return;
      }
      if (!response.ok) throw new Error(`status ${response.status}`);
      const parsed = parsePublicContent(await response.json());
      if (!parsed.success) {
        console.error("content cache: backend response rejected by public content schema; keeping the last valid copy");
        throw new Error("unknown response shape");
      }
      entry = { content: parsed.data, etag: response.headers.get("etag") };
      lastFetchFailed = false;
      await saveDisk(entry);
    } catch (error) {
      lastFetchFailed = true;
      log(`content cache: backend unavailable, using the last copy (${(error as Error).message})`);
      if (!entry && !diskTried) await loadDisk();
    }
  };

  return {
    /** Stale-while-revalidate: only a cold cache waits; `stale` means the last backend check failed. */
    async get(): Promise<{ content: PublicContent; stale: boolean }> {
      if (!entry || now() - checkedAt >= minIntervalMs) {
        inFlight ??= revalidate().finally(() => {
          inFlight = null;
        });
        if (!entry) await inFlight;
      }
      if (!entry) throw new ContentUnavailableError();
      return { content: entry.content, stale: lastFetchFailed };
    },
  };
};
