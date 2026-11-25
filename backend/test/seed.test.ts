// Content seed: valid against the CMS schemas, published, idempotent, and strictly read-only on the website files.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import type { RowDataPacket } from 'mysql2/promise';
import { SEED_FILE, seedContent, type Seed } from '../src/cli/seed-content.ts';
import { schemas, type ContentType } from '../src/content/schemas.ts';
import { config, setup, type Harness } from './helpers.ts';

const website = fileURLToPath(new URL('../../', import.meta.url));
let h: Harness;
let seed: Seed;
before(async () => {
  h = await setup();
  seed = JSON.parse(await readFile(SEED_FILE, 'utf8'));
});
after(() => h.close());

/** sha256 of every file under a folder, to prove a run changed nothing there. */
const fingerprint = async (dir: string) => {
  const files = (await readdir(dir, { recursive: true, withFileTypes: true })).filter((d) => d.isFile()).map((d) => join(d.parentPath, d.name)).sort();
  const hash = createHash('sha256');
  for (const f of files) hash.update(f).update(await readFile(f));
  return `${files.length}:${hash.digest('hex')}`;
};
// A few real entries of every type, with their real images (the full image set is checked by hand, see README).
const subset = (): Seed => ({
  items: Object.fromEntries(Object.entries(seed.items).map(([type, items]) => [type, type === 'product' ? items.filter((p) => ['vintage-cream', 'd-17', 'm-07'].includes(p.slug)) : items.slice(0, 2)])),
});

describe('seed file', () => {
  it('every entry is valid for its content schema (images replaced by placeholder ids) and holds no price', () => {
    const fake = '00000000-0000-4000-8000-000000000000';
    const swap = (d: Record<string, unknown>) =>
      JSON.parse(JSON.stringify(d), (k, v) => (v && typeof v === 'object' && 'path' in v ? { mediaId: fake, ...('caption' in v ? { caption: v.caption } : { role: v.role ?? 'main' }) } : v));
    let n = 0;
    for (const [type, items] of Object.entries(seed.items)) {
      for (const item of items) {
        const result = schemas[type as ContentType].safeParse(swap(item.data));
        assert.ok(result.success, `${type}/${item.slug}: ${JSON.stringify(result.error?.issues?.slice(0, 2))}`);
        n++;
      }
    }
    assert.ok(n > 100, `${n} entries`);
    assert.ok(!/"(price|startingPrice|jersey|pants)"\s*:/.test(JSON.stringify(seed.items)), 'no price fields in the seed');
    assert.ok(!JSON.stringify(seed.items).includes('Top Tier'), 'owner decision: Top Tier class is not seeded');
  });
});

describe('seed run', () => {
  it('creates and publishes the entries, leaves the website files untouched, and is idempotent', async () => {
    const [mediaBefore, srcBefore] = [await fingerprint(join(website, 'public', 'media')), await fingerprint(join(website, 'src', 'lib'))];
    const first = await seedContent(h.pool, { ...config, DATA_DIR: h.dataDir }, website, { seed: subset() });
    assert.ok(first.created >= 10 && first.skipped === 0, JSON.stringify(first));
    assert.ok(first.imagesStored > 0);

    const pub = (await h.app.inject({ method: 'GET', url: '/api/public/content' })).json();
    const cream = pub.products.find((p: { slug: string }) => p.slug === 'vintage-cream');
    assert.equal(cream.code, 'REF-02');
    assert.ok(cream.images.length >= 1 && cream.images[0].src.startsWith('/media/'));
    assert.equal(pub.contact.whatsapp, '6289654269940');
    assert.equal(pub.products.find((p: { slug: string }) => p.slug === 'm-07').vectorFile, '/media/collection-2026/motifs/cobalt-atlas.svg');
    assert.deepEqual(pub.sizeCharts.map((s: { group: string }) => s.group), ['Dewasa', 'Anak']);

    const again = await seedContent(h.pool, { ...config, DATA_DIR: h.dataDir }, website, { seed: subset() });
    assert.deepEqual([again.created, again.imagesStored], [0, 0], 'second run changes nothing');
    assert.equal(again.skipped, first.created);

    assert.equal(await fingerprint(join(website, 'public', 'media')), mediaBefore, 'public/media unchanged');
    assert.equal(await fingerprint(join(website, 'src', 'lib')), srcBefore, 'src/lib unchanged');
    const [[audit]] = await h.pool.query<RowDataPacket[]>("SELECT COUNT(*) AS n FROM audit_log WHERE action = 'content_seeded'");
    assert.equal(audit!.n, 2);
  });

  it('stores one media row per file even when the same file is used several times at once', async () => {
    const path = '/media/page-heroes/order-folded.webp';
    const img = (role: string) => ({ path, alt: 'Foto lipatan jersey', role });
    const doc = (title: string) => ({ title, sport: '', tag: '', description: '', date: '', images: [img('main'), img('full')] });
    const r = await seedContent(h.pool, { ...config, DATA_DIR: h.dataDir }, website, {
      seed: { items: { portfolio: [{ slug: 'same-file-a', data: doc('A') }, { slug: 'same-file-b', data: doc('B') }] } },
    });
    assert.equal(r.created, 2);
    const [rows] = await h.pool.query<RowDataPacket[]>("SELECT COUNT(*) AS n FROM media WHERE original_name = 'order-folded.webp' AND deleted_at IS NULL");
    assert.equal(rows[0]!.n, 1);
  });

  it('a seeded entry whose publish failed earlier is published on the next run (but never one taken down on purpose)', async () => {
    const one = { items: { size_chart: [{ slug: 'resume-me', data: { group: 'Resume', unit: 'cm', note: '', rows: [{ size: 'M', width: 50, length: 70 }] } }] } };
    // Simulate "created, then the publish failed": create the item exactly as the seed does, without publishing.
    const [[before]] = await h.pool.query<RowDataPacket[]>('SELECT COUNT(*) AS n FROM content_items');
    const { createContentService } = await import('../src/content/service.ts');
    const svc = createContentService(h.pool, config.CONTENT_MAX_PUBLIC_BYTES);
    await svc.create(null, { type: 'size_chart', slug: 'resume-me', data: one.items.size_chart[0]!.data, note: 'Seed dari website' });
    const r = await seedContent(h.pool, { ...config, DATA_DIR: h.dataDir }, website, { seed: one });
    assert.deepEqual([r.created, r.resumed], [0, 1]);
    const pub = (await h.app.inject({ method: 'GET', url: '/api/public/content' })).json();
    assert.ok(pub.sizeCharts.some((s: { slug: string }) => s.slug === 'resume-me'));
    const [[after]] = await h.pool.query<RowDataPacket[]>('SELECT COUNT(*) AS n FROM content_items');
    assert.equal(after!.n, before!.n + 1);

    const [[item]] = await h.pool.query<RowDataPacket[]>("SELECT id FROM content_items WHERE slug = 'resume-me'");
    await svc.unpublish(item!.id);
    assert.equal((await seedContent(h.pool, { ...config, DATA_DIR: h.dataDir }, website, { seed: one })).resumed, 0, 'taken down on purpose: left alone');
  });

  it('aligns the business-profile WhatsApp with the public contact only when it still holds the old default', async () => {
    const cfg = (await h.pool.query<RowDataPacket[]>("SELECT `value` FROM settings WHERE `key` = 'config'"))[0][0];
    if (cfg) await h.pool.query("UPDATE settings SET `value` = JSON_SET(`value`, '$.merchant.contact', '6285161302226') WHERE `key` = 'config'");
    else {
      const { default: defaults } = await import('../src/orders/lib/default-config.js');
      await h.pool.query("INSERT INTO settings (`key`, `value`, updated_at) VALUES ('config', ?, ?)", [
        JSON.stringify({ ...defaults, merchant: { ...defaults.merchant, contact: '6285161302226' } }), defaults.updatedAt,
      ]);
    }
    const result = await seedContent(h.pool, { ...config, DATA_DIR: h.dataDir }, website, { seed: subset() });
    assert.equal(result.profileAligned, true);
    const [[row]] = await h.pool.query<RowDataPacket[]>("SELECT JSON_VALUE(`value`, '$.merchant.contact') AS wa FROM settings WHERE `key` = 'config'");
    assert.equal(row!.wa, '6289654269940');

    await h.pool.query("UPDATE settings SET `value` = JSON_SET(`value`, '$.merchant.contact', '6281111111111') WHERE `key` = 'config'");
    assert.equal((await seedContent(h.pool, { ...config, DATA_DIR: h.dataDir }, website, { seed: subset() })).profileAligned, false, 'a typed number is left alone');
  });
});
