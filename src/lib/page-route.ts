// Shared pieces of the page routes: load the page's content (or drafts with ?preview=<token>) and build <head>.
import { getPageContent, type LoadedPage } from "./content.functions";
import { pageMeta, type Page } from "./site-content";

type Fallback = { title: string; description: string };

export const previewDeps = ({ search }: { search: Record<string, unknown> }) => ({
  preview: typeof search.preview === "string" ? search.preview : undefined,
});

export const loadPage = (page: Page) => ({ deps }: { deps: { preview?: string } }) =>
  getPageContent({ data: { page, preview: deps.preview } });

export const pageHead = (data: LoadedPage | undefined, fallback: Fallback | ((d?: LoadedPage) => Fallback)) => {
  const { title, description } = pageMeta(data, typeof fallback === "function" ? fallback(data) : fallback);
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      ...(data?.preview ? [{ name: "robots", content: "noindex, nofollow, noarchive" }] : []),
    ],
  };
};
