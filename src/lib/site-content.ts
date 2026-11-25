// Helpers to use the public content (shape and validation: content-schema.ts, server only). Runs on the server and in
// the browser. Type-only imports from content-schema.ts are erased at build time, so zod never reaches the browser.
// No `@/` imports so that `node --test` can load it directly.
import type { ApiImage, CmsPage, CmsProduct, Contact, Pricing, PublicContent } from "./content-schema.ts";

export type { ApiImage, CmsPage, CmsProduct, Contact, Pricing, PublicContent };

// ---------- helpers shared by pages ----------

export const formatRupiah = (n: number) => `Rp${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(n)}`;

/** Lowest jersey price per pcs across the classes on sale: the "mulai dari" figure. Null if none. */
export const startingPrice = (pricing: Pricing): number | null => {
  const prices = pricing.materials.map((m) => m.jersey).filter((p): p is number => p !== null);
  return prices.length ? Math.min(...prices) : null;
};

/** The public price table: one row per jersey class (flat price per pcs), and pants-only items listed apart. */
export const priceRows = (pricing: Pricing) => ({
  classes: pricing.materials
    .filter((m) => m.jersey !== null)
    .map((m) => ({ id: m.id, name: m.name, fabrics: m.fabrics, jersey: m.jersey as number, pants: m.pants })),
  pantsOnly: pricing.materials
    .filter((m) => m.jersey === null && m.pants !== null)
    .map((m) => ({ id: m.id, name: m.name, pants: m.pants as number })),
  collars: pricing.collars,
});

/** WhatsApp link from the CMS contact (never a number written in code). */
export const waLink = (contact: Contact | null, message: string) =>
  contact ? `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(message)}` : "/contact";

export const instagramUrl = (contact: Contact | null) =>
  contact?.instagram ? `https://www.instagram.com/${contact.instagram}/` : null;

/**
 * Only these may become an href: http(s), tel:, mailto:, or a path on this site. Anything else (javascript:, data:,
 * protocol-relative //host) is dropped. CMS text itself is never put into an href without passing through here.
 */
export const safeHref = (value: string): string | undefined => {
  const v = value.trim();
  if (v.startsWith("/") && !v.startsWith("//")) return v;
  try {
    const url = new URL(v);
    return ["http:", "https:", "tel:", "mailto:"].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
};

/** CMS text is plain text: one paragraph per non-empty line, rendered as React text (escaped), never as HTML. */
export const paragraphs = (value: string) => value.split("\n").map((l) => l.trim()).filter(Boolean);

// ---------- what each page needs (only that is sent to the browser) ----------

export const PAGES = ["home", "katalog", "material", "size", "order", "portfolio", "contact"] as const;
export type Page = (typeof PAGES)[number];
/** CMS page slug for a website page (the CMS calls the home page "beranda"). */
export const cmsPageSlug = (page: Page) => (page === "home" ? "beranda" : page);

export type PageContent = {
  page: Page;
  contact: PublicContent["contact"];
  cmsPage: CmsPage | null;
  /** Hero photos of every page: the header/navigation shows them. Small. */
  heroes: Record<string, ApiImage | null>;
  pricing: Pricing;
  products: CmsProduct[];
  materials: PublicContent["materials"];
  sizeCharts: PublicContent["sizeCharts"];
  portfolio: PublicContent["portfolio"];
  /** Order steps [heading, body] from the CMS "order" page (home + how-to-order). */
  steps: [string, string][];
};

/** Detail photos (portfolio slugs) the home page shows; their short captions live in HomeOverview. */
export const HOME_DETAIL_SLUGS = [
  "detail-hem-square-patch",
  "detail-neck-woven-label",
  "detail-collar-v-binding",
  "detail-raised-silicone",
  "detail-dtf-ivory",
  "detail-inside-overlock",
];

const productKinds: Partial<Record<Page, CmsProduct["kind"][]>> = {
  home: ["Pilihan Desain", "Pilihan Motif"],
  katalog: ["Pilihan Desain", "Pilihan Motif", "Produk Jadi"],
  size: ["Referensi Kerah"],
};

/** The slice of the payload a page renders. Everything else stays on the server. */
export const pageSlice = (content: PublicContent, page: Page): PageContent => {
  const kinds = productKinds[page] ?? [];
  return {
    page,
    contact: content.contact,
    cmsPage: content.pages[cmsPageSlug(page)] ?? null,
    heroes: Object.fromEntries(Object.entries(content.pages).map(([k, p]) => [k, p.hero])),
    pricing: content.pricing,
    products: content.products.filter((p) => kinds.includes(p.kind)),
    materials: page === "material" ? content.materials : [],
    sizeCharts: page === "size" ? content.sizeCharts : [],
    portfolio:
      page === "portfolio" ? content.portfolio : page === "home" ? content.portfolio.filter((p) => HOME_DETAIL_SLUGS.includes(p.slug)) : [],
    steps: page === "home" || page === "order" ? (content.pages.order?.sections ?? []).map((s) => [s.heading, s.body]) : [],
  };
};

/** Title + description for <head>: the CMS text when filled, else the page's built-in text. */
export const pageMeta = (data: PageContent | undefined, fallback: { title: string; description: string }) => {
  const title = data?.cmsPage?.title.trim() ? `${data.cmsPage.title.trim()} — Insafi Sports` : fallback.title;
  const description = (data?.cmsPage?.intro && paragraphs(data.cmsPage.intro)[0]) || fallback.description;
  return { title, description };
};
