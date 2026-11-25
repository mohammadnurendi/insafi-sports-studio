// Website content layer (Tahap 6): parser at the trust boundary, memory + ETag cache, disk fallback, 503 when nothing.
// Runs with Node's built-in runner and type stripping (`npm run test:website`), no extra dependencies.
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { ContentUnavailableError, createContentCache } from '../../src/server/content-cache.ts';
import { parsePublicContent } from '../../src/lib/content-schema.ts';
import { sampleContent } from './fixtures.ts';
import { publicPricing, configTextProblem } from '../../backend/src/content/pricing.ts';
import { currentConfig } from '../../backend/src/orders/lib/catalog.js';

let dir = '';
before(async () => { dir = await mkdtemp(join(tmpdir(), 'insafi-web-')); });
after(() => rm(dir, { recursive: true, force: true }));

type Call = { url: string; headers: Record<string, string> };
/** A fake backend: scripted responses, records every call. */
const fakeApi = (script: (call: Call, n: number) => Response | Promise<Response>) => {
  const calls: Call[] = [];
  const fetchImpl = async (url: string | URL | Request, init?: RequestInit) => {
    const call = { url: String(url), headers: Object.fromEntries(new Headers(init?.headers).entries()) };
    calls.push(call);
    return script(call, calls.length);
  };
  return { calls, fetchImpl: fetchImpl as typeof fetch };
};
const ok = (body: unknown, etag = '"v1"') => new Response(JSON.stringify(body), { status: 200, headers: { etag, 'content-type': 'application/json' } });

describe('parser', () => {
  it('accepts the maximum public pricing projection and rejects values beyond the contract', () => {
    const config = {
      priceLabel: 'Batas maksimum', minOrder: 1000,
      materials: Array.from({ length: 40 }, (_, i) => ({ id: i === 0 ? 'Pro_2' : `Material_${i}`, name: 'Bahan', fabrics: Array.from({ length: 30 }, (_, j) => `Kain ${j}`), jersey: 1_000_000_000, pants: null })),
      collars: Array.from({ length: 40 }, (_, i) => ({ id: `Kerah_${i}`, name: 'Kerah', fee: 1_000_000_000 })),
      extras: { long: 1_000_000_000 }, sizeFees: { XL: 1_000_000_000 },
    };
    const content = sampleContent();
    content.pricing = publicPricing(config) as typeof content.pricing;
    content.materials = content.pricing.materials.map(m => ({ ...m, description: '', highlights: [], images: [] }));
    assert.equal(configTextProblem(config), null);
    assert.ok(parsePublicContent(content).success);
    for (const mutate of [
      (c: typeof content) => { c.pricing.materials.push(c.pricing.materials[0]!); },
      (c: typeof content) => { c.pricing.collars.push(c.pricing.collars[0]!); },
      (c: typeof content) => { c.pricing.materials[0]!.id = 'x'.repeat(51); },
      (c: typeof content) => { c.pricing.materials[0]!.jersey = 1_000_000_001; },
      (c: typeof content) => { c.pricing.materials[0]!.fabrics.push('Kain ekstra'); },
    ]) {
      const invalid = structuredClone(content);
      mutate(invalid);
      assert.equal(parsePublicContent(invalid).success, false);
    }
    config.materials[0]!.fabrics.push('Kain ekstra');
    assert.match(configTextProblem(config)!, /maksimal 30/);
  });

  it('flattens legacy price arrays before projecting public pricing', () => {
    const c = sampleContent().pricing;
    const config = currentConfig({ ...c, catalogVersion: 2, materials: c.materials.map(m => ({ ...m, jersey: [1_000_000_000, 9, 8, 7, 6], pants: [5, 4, 3, 2, 1] })), extras: {}, sizeFees: {} });
    const content = sampleContent();
    content.pricing = publicPricing(config) as typeof content.pricing;
    assert.equal(content.pricing.materials[0]!.jersey, 1_000_000_000);
    assert.equal(content.pricing.materials[0]!.pants, 5);
    assert.ok(parsePublicContent(content).success);
  });
  it('accepts the real backend shape and refuses unknown or dangerous shapes', () => {
    assert.ok(parsePublicContent(sampleContent()).success);
    const extra = { ...sampleContent(), secret: 'x' };
    assert.equal(parsePublicContent(extra).success, false, 'unknown top-level field');
    const badImage = sampleContent();
    badImage.products[0]!.images[0]!.src = 'https://evil.example/x.webp';
    assert.equal(parsePublicContent(badImage).success, false, 'images must be local /media URLs');
    const badVector = sampleContent();
    badVector.products[0]!.vectorFile = 'javascript:alert(1)';
    assert.equal(parsePublicContent(badVector).success, false);
    const badPrice = sampleContent();
    (badPrice.pricing.materials[0] as { jersey: unknown }).jersey = '87000';
    assert.equal(parsePublicContent(badPrice).success, false, 'prices are numbers');
  });
});

describe('cache', () => {
  it('fetches once, then serves memory without calling the backend more than once per 10 s; 304 keeps the copy', async () => {
    let t = 1_000_000;
    const api = fakeApi((call, n) => (n === 1 ? ok(sampleContent()) : new Response(null, { status: 304, headers: { etag: '"v1"' } })));
    const cache = createContentCache({ origin: 'http://api.test', file: join(dir, 'a.json'), fetchImpl: api.fetchImpl, now: () => t });
    const first = await cache.get();
    assert.equal(first.content.contact?.whatsapp, '6289654269940');
    t += 5_000;
    await cache.get();
    assert.equal(api.calls.length, 1, 'no call within 10 s');
    t += 6_000;
    const again = await cache.get();
    assert.equal(api.calls.length, 2);
    assert.equal(api.calls[1]!.headers['if-none-match'], '"v1"', 'conditional revalidation');
    assert.equal(again.content.contact?.whatsapp, '6289654269940', '304 uses the stored copy');
    assert.equal(api.calls[0]!.url, 'http://api.test/api/public/content');
    assert.ok(!('cookie' in api.calls[0]!.headers), 'never sends a cookie');
  });

  it('keeps serving the last good copy when the API fails or answers with an unknown shape', async () => {
    let t = 0;
    const api = fakeApi((_c, n) => (n === 1 ? ok(sampleContent()) : n === 2 ? new Response('boom', { status: 500 }) : ok({ totally: 'wrong' }, '"v2"')));
    const cache = createContentCache({ origin: 'http://api.test', file: join(dir, 'b.json'), fetchImpl: api.fetchImpl, now: () => t });
    await cache.get();
    t += 11_000;
    assert.equal((await cache.get()).content.contact?.whatsapp, '6289654269940', 'after a 500');
    await new Promise(setImmediate);
    assert.equal((await cache.get()).stale, true);
    t += 11_000;
    assert.equal((await cache.get()).content.contact?.whatsapp, '6289654269940', 'after an invalid body');
    await new Promise(setImmediate);
    assert.equal(api.calls.length, 3);
  });

  it('survives a restart with the API down by reading the copy from disk; without any copy it is unavailable (503)', async () => {
    const file = join(dir, 'c.json');
    const up = fakeApi(() => ok(sampleContent()));
    await createContentCache({ origin: 'http://api.test', file, fetchImpl: up.fetchImpl }).get();
    const saved = JSON.parse(await readFile(file, 'utf8'));
    assert.equal(saved.etag, '"v1"');

    const down = fakeApi(() => { throw new TypeError('fetch failed'); });
    const restarted = createContentCache({ origin: 'http://api.test', file, fetchImpl: down.fetchImpl });
    const r = await restarted.get();
    assert.equal(r.content.contact?.whatsapp, '6289654269940');
    assert.equal(r.stale, true);

    const empty = createContentCache({ origin: 'http://api.test', file: join(dir, 'missing.json'), fetchImpl: down.fetchImpl });
    await assert.rejects(empty.get(), ContentUnavailableError);
  });

  it('a corrupted or foreign disk copy is ignored, not trusted', async () => {
    const file = join(dir, 'd.json');
    await writeFile(file, JSON.stringify({ etag: '"x"', content: { pricing: 'nope' } }));
    const down = fakeApi(() => new Response('', { status: 503 }));
    await assert.rejects(createContentCache({ origin: 'http://api.test', file, fetchImpl: down.fetchImpl }).get(), ContentUnavailableError);
  });

  it('concurrent requests share one backend call', async () => {
    const api = fakeApi(async () => { await new Promise((r) => setTimeout(r, 20)); return ok(sampleContent()); });
    const cache = createContentCache({ origin: 'http://api.test', file: join(dir, 'e.json'), fetchImpl: api.fetchImpl });
    await Promise.all([cache.get(), cache.get(), cache.get()]);
    assert.equal(api.calls.length, 1);
  });

  it('serves stale content immediately during one slow background refresh, then exposes the new copy', async () => {
    let t = 0;
    let release!: (response: Response) => void;
    const api = fakeApi((_call, n) => n === 1 ? ok(sampleContent()) : new Promise<Response>(r => { release = r; }));
    const file = join(dir, 'slow.json');
    const cache = createContentCache({ origin: 'http://api.test', file, fetchImpl: api.fetchImpl, now: () => t });
    await cache.get();
    t = 10_000;
    const results = await Promise.all([cache.get(), cache.get(), cache.get()]);
    assert.equal(api.calls.length, 2);
    assert.ok(results.every(r => r.content.pricing.priceLabel === sampleContent().pricing.priceLabel));
    const updated = sampleContent();
    updated.pricing.priceLabel = 'Harga terbaru';
    release(ok(updated, '"v2"'));
    // Await persistence so the background operation cannot outlive this test's temporary directory.
    for (let i = 0; i < 100; i++) {
      if (JSON.parse(await readFile(file, 'utf8')).etag === '"v2"') break;
      await new Promise(r => setTimeout(r, 5));
    }
    assert.equal((await cache.get()).content.pricing.priceLabel, 'Harga terbaru');
    assert.equal(api.calls.length, 2);
  });
});
