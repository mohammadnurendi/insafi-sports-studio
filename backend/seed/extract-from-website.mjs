// One-off, READ-ONLY: turns the website's src/lib data into backend/seed/content.json (CMS seed).
// Run from the repo root: node backend/seed/extract-from-website.mjs   (uses the website's own esbuild, writes nothing in src/)
// Owner decisions (Tahap 5): prices are NOT taken from the website (the order configuration is the single source), the
// Top Tier / Microcool classes are not seeded, external third-party images are not downloaded, SVGs stay static files.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const esbuild = createRequire(root + 'package.json')('esbuild');
const entry = ['insafi-data', 'catalogue', 'featured-selection', 'product-photos', 'hero-images', 'material-textures', 'original-collars', 'collars', 'size-chart']
  .map((f, i) => `export * as m${i} from './src/lib/${f}';`).join('\n');
const built = esbuild.buildSync({ stdin: { contents: entry, resolveDir: root, loader: 'ts' }, bundle: true, format: 'cjs', write: false, platform: 'node', logLevel: 'error' });
const mod = { exports: {} };
new Function('module', 'exports', 'require', built.outputFiles[0].text)(mod, mod.exports, () => { throw new Error('no runtime imports expected'); });
const [data, cat, featured, photos, heroes, textures, collars, collarRefs, sizes] = Array.from({ length: 9 }, (_, i) => mod.exports[`m${i}`]);

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
const local = (p) => typeof p === 'string' && p.startsWith('/media/') && !p.endsWith('.svg');
const img = (path, alt, role = 'main') => (local(path) ? [{ path, alt: String(alt).slice(0, 300), role }] : []);
// The 'full' image only when it is a different file from the main one.
const full = (main, path, alt) => (path && path !== main ? img(path, alt, 'full') : []);
const skipped = { externalImages: [], prices: 'not seeded: order configuration is the single source' };

const featuredIds = new Map([...featured.mixedFeaturedProducts, ...cat.featuredProducts].map((f) => [f.id, f]));
const products = [];

// Category showcase products. Their price ("startingPrice") and free-text fabric class are not carried over.
for (const p of data.products) {
  if (!local(p.image)) skipped.externalImages.push({ product: p.id, url: p.image });
  const f = featuredIds.get(p.id);
  products.push({
    slug: slug(p.id),
    data: {
      code: f?.code ?? '', name: p.name, kind: 'Kategori', category: p.category, tagline: p.tagline, description: p.description,
      features: p.features, colors: [], palette: p.colors.filter((c) => /^#[0-9a-f]{6}$/i.test(c)), homeLabel: f?.homeLabel ?? '',
      featured: Boolean(f), fullKit: false, pairedSlug: '', materialId: '', vectorFile: '', images: img(p.image, p.name),
    },
  });
}
// Catalogue: designs, motifs, complete kits.
for (const c of cat.catalogue) {
  const f = featuredIds.get(c.id);
  products.push({
    slug: slug(c.id),
    data: {
      code: c.code, name: c.name, kind: c.kind, category: '', tagline: '', description: c.description ?? '', features: [], colors: [],
      palette: c.palette ?? [], homeLabel: f?.homeLabel ?? c.homeLabel ?? '', featured: Boolean(f), fullKit: Boolean(c.fullKit),
      pairedSlug: c.pairedId ? slug(c.pairedId) : '', materialId: '',
      vectorFile: (c.vectorFile ?? (String(c.image).endsWith('.svg') ? c.image : '')) || '',
      images: [...img(c.image, c.name), ...full(c.image, c.fullImage, `${c.name} (gambar penuh)`)],
    },
  });
}
// Original collar references (shapes only; collar prices live in the order configuration).
const refDetail = new Map(collarRefs.collarReferences.map((r) => [r.name, r.detail]));
for (const c of collars.originalCollars) {
  products.push({
    slug: slug(`kerah-${c.id}`),
    data: {
      code: '', name: c.name, kind: 'Referensi Kerah', category: c.group, tagline: '', description: refDetail.get(c.name) ?? '', features: [],
      colors: [], palette: [], homeLabel: '', featured: false, fullKit: false, pairedSlug: '', materialId: '', vectorFile: '',
      images: [...img(c.image, `Kerah ${c.name}`), ...full(c.image, c.fullImage, `Kerah ${c.name} (gambar penuh)`)],
    },
  });
}

// Materials: only the classes that exist in the order configuration (reguler, premium, pro); names/fabrics/prices come from there.
const materials = data.materials
  .filter((m) => ['reguler', 'premium'].includes(slug(m.name)))
  .map((m) => ({ slug: slug(m.name), data: { materialId: slug(m.name), description: m.desc, highlights: [], images: [] } }));
materials.push({ slug: 'pro', data: { materialId: 'pro', description: '', highlights: [], images: [] } });

const sizeCharts = Object.entries(sizes.sizeCharts).map(([group, rows], i) => ({
  slug: slug(group), sort: i,
  data: { group, unit: 'cm', note: 'Ukuran kaos diukur dalam posisi rata (flat).', rows: rows.map((r) => ({ size: r.size, width: r.width, length: r.length })) },
}));

const portfolio = photos.productGallery.map((p, i) => ({
  slug: slug(p.id), sort: i,
  data: { title: p.name, sport: '', tag: p.tag ?? '', description: '', date: p.addedAt ?? '', images: [...img(p.image, p.name), ...full(p.image, p.fullImage, `${p.name} (gambar penuh)`)] },
}));

const contact = [{
  slug: 'utama',
  data: { whatsapp: '6289654269940', instagram: 'insafisports', email: 'insafi.id@gmail.com', address: 'Jl. Manisi No. 240A, Cipadung, Cibiru - Bandung\nKota Bandung\nJawa Barat', hours: '' },
}];

// Pages: hero images and the order steps come from src/lib; everything else is an empty slot filled in Tahap 6.
const pageNames = { beranda: 'Beranda', katalog: 'Katalog', material: 'Bahan', size: 'Panduan ukuran', order: 'Cara pesan', portfolio: 'Portofolio', contact: 'Kontak', pricing: 'Harga' };
const pages = Object.entries(pageNames).map(([key, name], i) => ({
  slug: key, sort: i,
  data: {
    name, title: '', intro: '',
    hero: img(heroes.pageHeroImages[key], `Foto utama halaman ${name}`)[0] ?? null,
    sections: key === 'order' ? data.steps.map((s) => ({ key: `langkah-${s.n}`, heading: s.title, body: s.desc })) : [],
    gallery: key === 'material' ? textures.materialTextures.flatMap((t) => img(t.image, `Tekstur kain: ${t.name}`).map((x) => ({ ...x, caption: `${t.name}. ${t.description}` }))) : [],
  },
}));

// The same finished product can appear as a category showcase and as a catalogue "Produk Jadi": keep one entry, the catalogue's
// kind and code, every field that is filled in either source, and the images of both (no duplicates).
const merged = new Map();
for (const p of products) {
  const prev = merged.get(p.slug);
  if (!prev) { merged.set(p.slug, p); continue; }
  const a = prev.data, b = p.data, pick = (x, y) => (Array.isArray(x) ? (x.length ? x : y) : x || y);
  const data = Object.fromEntries(Object.keys(a).map((k) => [k, pick(b[k], a[k])]));
  data.featured = a.featured || b.featured;
  data.images = [...a.images, ...b.images].filter((im, i, all) => all.findIndex((x) => x.path === im.path) === i);
  merged.set(p.slug, { slug: p.slug, data });
}

const out = { generatedFrom: 'src/lib (read-only)', skipped, items: { product: [...merged.values()].map((p, i) => ({ ...p, sort: i })), material: materials.map((m, i) => ({ ...m, sort: i })), size_chart: sizeCharts, portfolio, contact, page: pages } };
writeFileSync(new URL('./content.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(Object.entries(out.items).map(([k, v]) => `${k}: ${v.length}`).join(', '), '| external images skipped:', skipped.externalImages.length);
