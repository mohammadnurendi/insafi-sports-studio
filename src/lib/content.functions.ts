// Server function behind every page loader. Runs on the website's server only; the browser calls it through the
// website itself (never the backend directly), and receives only the slice of content its page renders.
import { createServerFn } from "@tanstack/react-start";
import { PAGES, pageSlice, type Page, type PageContent } from "./site-content.ts";

export const CONTENT_UNAVAILABLE = "CONTENT_UNAVAILABLE";
const TOKEN = /^[A-Za-z0-9_-]{10,400}\.[A-Za-z0-9_-]{20,100}$/;

export type LoadedPage = PageContent & { preview: boolean };

export const getPageContent = createServerFn({ method: "GET" })
  .validator((input: unknown): { page: Page; preview?: string } => {
    const { page, preview } = (input ?? {}) as { page?: unknown; preview?: unknown };
    if (typeof page !== "string" || !(PAGES as readonly string[]).includes(page)) throw new Error("Unknown page");
    return { page: page as Page, preview: typeof preview === "string" && TOKEN.test(preview) ? preview : undefined };
  })
  .handler(async ({ data }): Promise<LoadedPage> => {
    const { contentCache, fetchPreviewContent } = await import("../server/content.server.ts");
    const { ContentUnavailableError } = await import("../server/content-cache.ts");
    const { setResponseHeader, setResponseStatus } = await import("@tanstack/react-start/server");

    if (data.preview) {
      const drafts = await fetchPreviewContent(data.preview);
      if (drafts) {
        // Draft content: never stored by a browser or proxy, never indexed, URL (with the token) never sent onwards.
        setResponseHeader("cache-control", "no-store");
        setResponseHeader("x-robots-tag", "noindex, nofollow, noarchive");
        setResponseHeader("referrer-policy", "no-referrer");
        return { ...pageSlice(drafts, data.page), preview: true };
      }
    }
    try {
      const { content } = await contentCache.get();
      return { ...pageSlice(content, data.page), preview: false };
    } catch (error) {
      if (error instanceof ContentUnavailableError) {
        setResponseStatus(503);
        setResponseHeader("cache-control", "no-store");
        setResponseHeader("retry-after", "60");
        throw new Error(CONTENT_UNAVAILABLE); // no backend details reach the browser
      }
      throw error;
    }
  });
