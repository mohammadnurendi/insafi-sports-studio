import { z } from 'zod';

/**
 * Content is plain text only: the website escapes it on output, and we never store HTML. Anything that looks like a tag
 * (`<b>`, `</p>`, `<!--`, `<script`), a `javascript:` / `data:text/html` URL, or an `on…=` handler is refused, so a
 * mistake in a later renderer cannot turn CMS text into script. Line breaks are allowed only where `multiline` is set.
 */
// HTML starts a tag only when "<" is directly followed by a letter, "/", "!" or "?"; "< Rp100.000" stays plain text.
const TAG_LIKE = /<[/!?a-z]/i;
const SCRIPT_SCHEME = /javascript:|vbscript:|data:text\/html/i;
const EVENT_HANDLER = /\bon[a-z]+\s*=/i;
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;
// Browsers drop whitespace inside URL schemes and decode entities in attributes: test the scheme check on a squashed copy
// ("java\tscript:", "jav&#x09;ascript:"), so splitting the word does not get it past.
const squash = (s: string) => s.replace(/&#?[a-z0-9]+;?/gi, '').replace(/\s+/g, '');

/** Why a string is not acceptable as plain text for the public site, or null. Shared by CMS content, alt texts and prices. */
export const plainTextProblem = (s: string, { multiline = false } = {}): string | null => {
  if (TAG_LIKE.test(s)) return 'Tidak boleh berisi HTML; tulis teks biasa.';
  // Schemes on the squashed copy (a split word still counts); handlers on the original (squashing would erase the word boundary).
  if (SCRIPT_SCHEME.test(squash(s)) || EVENT_HANDLER.test(s)) return 'Teks berisi pola yang tidak diizinkan.';
  if (CONTROL.test(s)) return 'Teks berisi karakter kontrol.';
  if (!multiline && /[\n\t]/.test(s)) return 'Tidak boleh berisi baris baru atau tab.';
  return null;
};

export const text = (max: number, { multiline = false, min = 0 } = {}) =>
  z
    .string()
    .transform((s) => s.replace(/\r\n?/g, '\n').trim())
    .refine((s) => s.length >= min, min ? `Wajib diisi (minimal ${min} karakter).` : 'Wajib diisi.')
    .refine((s) => s.length <= max, `Maksimal ${max} karakter.`)
    .superRefine((s, ctx) => {
      const problem = plainTextProblem(s, { multiline });
      if (problem) ctx.addIssue({ code: 'custom', message: problem });
    });

export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const slug = z.string().max(80).regex(SLUG, 'Slug: huruf kecil, angka, dan tanda hubung.');
const optionalSlug = z.union([z.literal(''), slug]);
const uuid = z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/, 'Gambar tidak valid.');

const image = z.object({ mediaId: uuid, role: z.enum(['main', 'full', 'detail']).default('main') }).strict();
const captioned = z.object({ mediaId: uuid, caption: text(300).default('') }).strict();

export const CONTENT_TYPES = ['product', 'material', 'size_chart', 'portfolio', 'contact', 'page'] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

/** Upper bounds per type keep the public payload small and predictable. */
export const MAX_ITEMS: Record<ContentType, number> = { product: 400, material: 20, size_chart: 10, portfolio: 200, contact: 1, page: 30 };

// No price field exists in any schema (`.strict()` refuses unknown keys): prices live only in the order configuration.
export const schemas = {
  product: z
    .object({
      code: text(20),
      name: text(120, { min: 1 }),
      kind: z.enum(['Kategori', 'Produk Jadi', 'Pilihan Desain', 'Pilihan Motif', 'Referensi Kerah']),
      category: text(40),
      tagline: text(200),
      description: text(1500, { multiline: true }),
      features: z.array(text(120, { min: 1 })).max(12),
      colors: z.array(text(40, { min: 1 })).max(12),
      palette: z.array(z.string().regex(/^#[0-9a-f]{6}$/i, 'Warna palet: format #RRGGBB.')).max(8),
      homeLabel: text(120),
      featured: z.boolean(),
      fullKit: z.boolean(),
      pairedSlug: optionalSlug,
      /** Id of a material in the order configuration ('' = none). Checked against the configuration on save. */
      materialId: optionalSlug,
      /** A static SVG that ships with the website (never uploaded: the media pipeline refuses SVG on purpose). */
      vectorFile: z.union([z.literal(''), z.string().max(200).regex(/^\/media\/[a-z0-9][a-z0-9_-]*(?:\/[a-z0-9][a-z0-9_.-]*)*\.svg$/, 'Berkas vektor tidak valid.')]),
      images: z.array(image).max(12),
    })
    .strict(),
  material: z
    .object({
      materialId: slug,
      description: text(1500, { multiline: true }),
      highlights: z.array(text(120, { min: 1 })).max(8),
      images: z.array(image).max(8),
    })
    .strict(),
  size_chart: z
    .object({
      group: text(40, { min: 1 }),
      unit: z.literal('cm'),
      note: text(300, { multiline: true }),
      rows: z
        .array(z.object({ size: text(10, { min: 1 }), width: z.number().int().min(1).max(300), length: z.number().int().min(1).max(300) }).strict())
        .min(1)
        .max(30),
    })
    .strict(),
  portfolio: z
    .object({
      title: text(150, { min: 1 }),
      sport: text(40),
      tag: text(60),
      description: text(1500, { multiline: true }),
      date: z.union([z.literal(''), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]),
      images: z.array(image).min(1, 'Minimal satu foto.').max(12),
    })
    .strict(),
  contact: z
    .object({
      /** Digits only, Indonesian international format, e.g. 628123456789. */
      whatsapp: z.string().regex(/^62\d{8,13}$/, 'WhatsApp: angka saja, diawali 62 (contoh 628123456789).'),
      instagram: z.union([z.literal(''), z.string().regex(/^[a-z0-9._]{1,30}$/, 'Instagram: nama akun tanpa @.')]),
      email: z.union([z.literal(''), z.email().max(120)]),
      address: text(300, { multiline: true }),
      hours: text(200, { multiline: true }),
    })
    .strict(),
  page: z
    .object({
      name: text(60, { min: 1 }),
      title: text(150),
      intro: text(1000, { multiline: true }),
      hero: image.nullable(),
      sections: z.array(z.object({ key: slug, heading: text(150), body: text(3000, { multiline: true }) }).strict()).max(30),
      gallery: z.array(captioned).max(30),
    })
    .strict(),
} satisfies Record<ContentType, z.ZodType>;

export type ContentData = { [T in ContentType]: z.infer<(typeof schemas)[T]> };

/** All media ids referenced by a content document (images, hero, gallery). */
export const mediaIdsOf = (data: unknown): string[] => {
  const ids = new Set<string>();
  const walk = (v: unknown) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) k === 'mediaId' && typeof x === 'string' ? ids.add(x) : walk(x);
  };
  walk(data);
  return [...ids];
};
