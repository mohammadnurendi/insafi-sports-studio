// Shape of GET /api/public/content (backend/src/content/service.ts buildPayload) and its validation at the trust
// boundary. Server only: keep it out of browser code so zod stays out of the client bundle (site-content.ts re-exports
// the types only). No `@/` imports so that `node --test` can load it directly.
import { z } from "zod";

// Local, content-addressed images only (served from /media by nginx in production, proxied in dev).
const mediaUrl = z.string().regex(/^\/media\/[a-f0-9]{16}\/\d{2,4}\.(webp|avif)$/);
const variant = z.object({ width: z.number().int().positive(), webp: mediaUrl, avif: mediaUrl }).strict();
const image = z
  .object({
    alt: z.string().max(300),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    src: mediaUrl,
    variants: z.array(variant).min(1).max(8),
    role: z.enum(["main", "full", "detail"]).optional(),
    caption: z.string().max(300).optional(),
  })
  .strict();
const text = (max: number) => z.string().max(max);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const price = z.number().int().min(0).max(1_000_000_000);
const pricingId = z.string().min(1).max(50);

const product = z
  .object({
    slug,
    code: text(20),
    name: text(120),
    kind: z.enum(["Kategori", "Produk Jadi", "Pilihan Desain", "Pilihan Motif", "Referensi Kerah"]),
    category: text(40),
    tagline: text(200),
    description: text(1500),
    features: z.array(text(120)).max(12),
    colors: z.array(text(40)).max(12),
    palette: z.array(z.string().regex(/^#[0-9a-f]{6}$/i)).max(8),
    homeLabel: text(120),
    featured: z.boolean(),
    fullKit: z.boolean(),
    pairedSlug: z.union([z.literal(""), slug]),
    materialId: z.union([z.literal(""), slug]),
    // A static SVG of the website itself (public/media/...), never a remote URL.
    vectorFile: z.union([z.literal(""), z.string().regex(/^\/media\/[a-z0-9][a-z0-9_-]*(?:\/[a-z0-9][a-z0-9_.-]*)*\.svg$/)]),
    images: z.array(image).max(12),
  })
  .strict();

const pricingMaterial = z
  .object({ id: pricingId, name: text(100), fabrics: z.array(text(100)).max(30), jersey: price.nullable(), pants: price.nullable() })
  .strict();

const schema = z
  .object({
    contact: z
      .object({
        whatsapp: z.string().regex(/^62\d{8,13}$/),
        instagram: z.union([z.literal(""), z.string().regex(/^[a-z0-9._]{1,30}$/)]),
        email: text(120),
        address: text(300),
        hours: text(200),
      })
      .strict()
      .nullable(),
    pages: z.record(
      slug,
      z
        .object({
          name: text(60),
          title: text(150),
          intro: text(1000),
          hero: image.nullable(),
          sections: z.array(z.object({ key: slug, heading: text(150), body: text(3000) }).strict()).max(30),
          gallery: z.array(image).max(30),
        })
        .strict(),
    ),
    products: z.array(product).max(400),
    materials: z
      .array(
        pricingMaterial
          .extend({ description: text(1500), highlights: z.array(text(120)).max(8), images: z.array(image).max(8) })
          .strict(),
      )
      .max(40),
    sizeCharts: z
      .array(
        z
          .object({
            slug,
            group: text(40),
            unit: z.literal("cm"),
            note: text(300),
            rows: z.array(z.object({ size: text(10), width: z.number().int(), length: z.number().int() }).strict()).max(30),
          })
          .strict(),
      )
      .max(10),
    portfolio: z
      .array(
        z
          .object({ slug, title: text(150), sport: text(40), tag: text(60), description: text(1500), date: z.string().max(10), images: z.array(image).max(12) })
          .strict(),
      )
      .max(200),
    pricing: z
      .object({
        priceLabel: text(100),
        minOrder: z.number().int().min(1).max(1000),
        materials: z.array(pricingMaterial).max(40),
        extras: z.array(z.object({ id: slug, label: text(60), price }).strict()).max(10),
        sizeFees: z.array(z.object({ size: z.enum(["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL", "5XL"]), price }).strict()).max(9),
        collars: z.array(z.object({ id: pricingId, name: text(100), fee: price }).strict()).max(40),
      })
      .strict(),
  })
  .strict();

export type PublicContent = z.infer<typeof schema>;
export type ApiImage = z.infer<typeof image>;
export type CmsProduct = z.infer<typeof product>;
export type CmsPage = PublicContent["pages"][string];
export type Pricing = PublicContent["pricing"];
export type Contact = NonNullable<PublicContent["contact"]>;

/** Validates untrusted JSON from the backend (or from the disk copy). Unknown fields are refused, not passed through. */
export const parsePublicContent = (json: unknown) => schema.safeParse(json);
