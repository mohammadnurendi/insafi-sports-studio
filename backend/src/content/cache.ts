// In-memory copy of the public content response (body + ETag), so anonymous GETs and 304s do not rebuild it from the DB.
// Every change that can alter it calls invalidatePublicContent(). The short TTL covers changes made by another process
// (e.g. the seed CLI). shortcut: per-process memory; if the API ever runs as several processes, share or drop this cache.
const TTL_MS = 30_000;
let entry: { body: string; etag: string; at: number } | null = null;

export const invalidatePublicContent = (): void => {
  entry = null;
};

export const cachedPublicContent = () => (entry && Date.now() - entry.at < TTL_MS ? entry : null);

export const storePublicContent = (body: string, etag: string) => {
  entry = { body, etag, at: Date.now() };
  return entry;
};
