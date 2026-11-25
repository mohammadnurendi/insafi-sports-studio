// Tahap 5 CMS: draft -> publish with history, plain-text validation, public read-only endpoint, prices from one source.
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import type { RowDataPacket } from 'mysql2/promise';
import sharp from 'sharp';
import { buildApp } from '../src/app.ts';
import { newOrder } from '../src/orders/lib/domain.js';
import { config, PASSWORD, sessionCookie, setup, totpNow, type Harness } from './helpers.ts';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;
let h: Harness;
let boss: string;
let cs: string;

before(async () => {
  h = await setup();
  boss = await sessionCookie(h.app, { username: 'boss', password: PASSWORD, otp: totpNow() });
  cs = await sessionCookie(h.app, { username: 'cs1', password: PASSWORD });
});
after(() => h.close());

const call = async (method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', url: string, payload?: unknown, cookie = boss) => {
  const res = await h.app.inject({
    method, url,
    headers: { origin: config.ALLOWED_ORIGIN, ...(cookie ? { cookie } : {}), ...(payload !== undefined ? { 'content-type': 'application/json' } : {}) },
    payload: payload !== undefined ? JSON.stringify(payload) : undefined,
  });
  return { status: res.statusCode, json: (res.body ? res.json() : null) as Json, headers: res.headers, body: res.body };
};
const publicContent = (headers: Record<string, string> = {}) => h.app.inject({ method: 'GET', url: '/api/public/content', headers });

const uploadImage = async (alt = 'Jersey futsal merah tampak depan') => {
  const bytes = await sharp({ create: { width: 640, height: 480, channels: 3, background: { r: 180, g: 30, b: 40 } } }).jpeg().toBuffer();
  const form = new FormData();
  form.append('file', new File([bytes as Uint8Array<ArrayBuffer>], 'jersey.jpg', { type: 'image/jpeg' }));
  form.append('alt', alt);
  const encoded = new Response(form);
  const res = await h.app.inject({
    method: 'POST', url: '/api/admin/media',
    headers: { origin: config.ALLOWED_ORIGIN, cookie: boss, 'content-type': encoded.headers.get('content-type') ?? '' },
    payload: Buffer.from(await encoded.arrayBuffer()),
  });
  assert.equal(res.statusCode, 201, res.body);
  return res.json().media.id as string;
};

const product = (over: Json = {}): Json => ({
  code: 'D-01', name: 'Red Tempo', kind: 'Pilihan Desain', category: 'Futsal', tagline: '', description: 'Garis merah tegas.',
  features: [], colors: [], palette: ['#aa0000'], homeLabel: '', featured: false, fullKit: false, pairedSlug: '', materialId: '',
  vectorFile: '', images: [], ...over,
});
const create = async (type: string, slug: string, data: Json) => {
  const res = await call('POST', '/api/admin/content', { type, slug, data });
  assert.equal(res.status, 201, JSON.stringify(res.json));
  return res.json.item as Json;
};
const lastAudit = async (action: string) => {
  const [rows] = await h.pool.query<RowDataPacket[]>('SELECT details, entity_id FROM audit_log WHERE action = ? ORDER BY id DESC LIMIT 1', [action]);
  const r = rows[0] as (RowDataPacket & { entity_id: string }) | undefined;
  return r && { entity_id: r.entity_id, details: typeof r.details === 'string' ? JSON.parse(r.details) : r.details };
};

describe('access', () => {
  it('every admin content and price-history route is super-admin only; no session is 401', async () => {
    const routes: [string, string, unknown?][] = [
      ['GET', '/api/admin/content'], ['GET', '/api/admin/content/preview'], ['GET', '/api/admin/content/x'],
      ['POST', '/api/admin/content', {}], ['PUT', '/api/admin/content/x/draft', {}], ['POST', '/api/admin/content/x/publish', {}],
      ['POST', '/api/admin/content/x/unpublish', {}], ['POST', '/api/admin/content/x/restore', {}], ['PATCH', '/api/admin/content/x', {}],
      ['POST', '/api/admin/content/publish-drafts', {}], ['GET', '/api/admin/settings/revisions'], ['POST', '/api/admin/settings/revisions/1/restore', {}],
    ];
    for (const [method, url, body] of routes) {
      assert.equal((await call(method as 'GET', url, body, cs)).status, 403, `${method} ${url} as CS`);
      assert.equal((await call(method as 'GET', url, body, '')).status, 401, `${method} ${url} without session`);
    }
  });

  it('the public endpoint needs no session', async () => {
    assert.equal((await publicContent()).statusCode, 200);
  });
});

describe('draft -> publish -> history', () => {
  it('a draft is invisible until published; later drafts do not change the published version', async () => {
    const item = await create('product', 'red-tempo', product());
    assert.equal(item.status, 'draft');
    assert.ok(!(await publicContent()).json().products.some((p: Json) => p.slug === 'red-tempo'), 'draft not public');

    assert.equal((await call('POST', `/api/admin/content/${item.id}/publish`, { revision: 1 })).status, 200);
    let pub = (await publicContent()).json().products.find((p: Json) => p.slug === 'red-tempo');
    assert.equal(pub.name, 'Red Tempo');

    const saved = await call('PUT', `/api/admin/content/${item.id}/draft`, { baseRevision: 1, data: product({ name: 'Red Tempo 2' }) });
    assert.equal(saved.status, 200, JSON.stringify(saved.json));
    assert.equal(saved.json.item.status, 'changed');
    pub = (await publicContent()).json().products.find((p: Json) => p.slug === 'red-tempo');
    assert.equal(pub.name, 'Red Tempo', 'public still shows the published version');

    const preview = (await call('GET', '/api/admin/content/preview')).json;
    assert.equal(preview.products.find((p: Json) => p.slug === 'red-tempo').name, 'Red Tempo 2', 'preview shows the draft');

    assert.equal((await call('POST', `/api/admin/content/${item.id}/publish`, { revision: 2 })).status, 200);
    pub = (await publicContent()).json().products.find((p: Json) => p.slug === 'red-tempo');
    assert.equal(pub.name, 'Red Tempo 2');
    assert.equal((await lastAudit('content_published'))?.entity_id, item.id);
  });

  it('an old version can be restored as a new draft and published again; history is never rewritten', async () => {
    const item = await create('product', 'heritage', product({ name: 'Heritage' }));
    await call('PUT', `/api/admin/content/${item.id}/draft`, { baseRevision: 1, data: product({ name: 'Heritage Baru' }) });
    await call('POST', `/api/admin/content/${item.id}/publish`, { revision: 2 });

    const restored = await call('POST', `/api/admin/content/${item.id}/restore`, { revision: 1, baseRevision: 2 });
    assert.equal(restored.status, 200, JSON.stringify(restored.json));
    assert.equal(restored.json.item.latestRevision, 3);
    await call('POST', `/api/admin/content/${item.id}/publish`, { revision: 3 });
    assert.equal((await publicContent()).json().products.find((p: Json) => p.slug === 'heritage').name, 'Heritage');

    const detail = (await call('GET', `/api/admin/content/${item.id}`)).json;
    assert.deepEqual(detail.revisions.map((r: Json) => r.revision), [3, 2, 1]);
    assert.match(detail.revisions[0].note, /versi 1/);
    assert.equal((await lastAudit('content_restored'))?.details.fromRevision, 1);
  });

  it('stale edits are refused (409): saving on an old base, publishing a revision that is not the newest', async () => {
    const item = await create('product', 'stale', product({ name: 'Stale' }));
    await call('PUT', `/api/admin/content/${item.id}/draft`, { baseRevision: 1, data: product({ name: 'Stale A' }) });
    assert.equal((await call('PUT', `/api/admin/content/${item.id}/draft`, { baseRevision: 1, data: product({ name: 'Stale B' }) })).status, 409);
    assert.equal((await call('POST', `/api/admin/content/${item.id}/publish`, { revision: 1 })).status, 409);
  });

  it('two simultaneous saves on the same base: exactly one wins', async () => {
    const item = await create('product', 'race', product({ name: 'Race' }));
    const results = await Promise.all(['A', 'B'].map((n) => call('PUT', `/api/admin/content/${item.id}/draft`, { baseRevision: 1, data: product({ name: n }) })));
    assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
    const [[row]] = await h.pool.query<RowDataPacket[]>('SELECT COUNT(*) AS n FROM content_revisions WHERE item_id = ?', [item.id]);
    assert.equal(row!.n, 2);
  });

  it('unpublish and archive take an item off the public site', async () => {
    const a = await create('product', 'off-a', product({ name: 'Off A' }));
    const b = await create('product', 'off-b', product({ name: 'Off B' }));
    for (const x of [a, b]) await call('POST', `/api/admin/content/${x.id}/publish`, { revision: 1 });
    assert.equal((await call('POST', `/api/admin/content/${a.id}/unpublish`, {})).status, 200);
    assert.equal((await call('PATCH', `/api/admin/content/${b.id}`, { archived: true })).status, 200);
    const slugs = (await publicContent()).json().products.map((p: Json) => p.slug);
    assert.ok(!slugs.includes('off-a') && !slugs.includes('off-b'));
  });

  it('"publish all drafts" publishes every pending change at once', async () => {
    const a = await create('product', 'bulk-a', product({ name: 'Bulk A' }));
    const b = await create('product', 'bulk-b', product({ name: 'Bulk B' }));
    const res = await call('POST', '/api/admin/content/publish-drafts', {});
    assert.equal(res.status, 200);
    assert.ok(res.json.published >= 2);
    const slugs = (await publicContent()).json().products.map((p: Json) => p.slug);
    assert.ok(slugs.includes('bulk-a') && slugs.includes('bulk-b'), `${a.id} ${b.id}`);
  });
});

describe('validation: plain text only, known fields only, references must exist', () => {
  it('refuses HTML, script handlers and javascript: URLs in any text field', async () => {
    const bad = ['<script>alert(1)</script>', 'Halo <b>tebal</b>', '<img src=x onerror=alert(1)>', 'klik onclick=alert(1)', 'javascript:alert(1)', '<!-- komentar -->', 'a\u0000b'];
    for (const value of bad) {
      for (const field of ['name', 'description', 'tagline']) {
        const res = await call('POST', '/api/admin/content', { type: 'product', slug: 'xss-test', data: product({ [field]: value }) });
        assert.equal(res.status, 400, `${field}=${JSON.stringify(value)}`);
      }
      const page = await call('POST', '/api/admin/content', { type: 'page', slug: 'xss-page', data: { name: 'X', title: '', intro: '', hero: null, sections: [{ key: 'a', heading: '', body: value }], gallery: [] } });
      assert.equal(page.status, 400, `section body ${JSON.stringify(value)}`);
    }
    // ordinary text with comparison signs and line breaks where allowed is fine
    const ok = await call('POST', '/api/admin/content', { type: 'product', slug: 'plain-ok', data: product({ description: 'Minimal 12 pcs; harga < Rp100.000.\nBaris kedua.' }) });
    assert.equal(ok.status, 201, JSON.stringify(ok.json));
    const line = await call('POST', '/api/admin/content', { type: 'product', slug: 'one-line', data: product({ name: 'Dua\nbaris' }) });
    assert.equal(line.status, 400);
  });

  it('refuses unknown fields, so no price can be stored in the CMS', async () => {
    for (const extra of [{ price: 90000 }, { startingPrice: 70000 }, { jersey: 87000 }]) {
      const res = await call('POST', '/api/admin/content', { type: 'product', slug: 'price-test', data: product(extra) });
      assert.equal(res.status, 400, JSON.stringify(extra));
    }
    const mat = await call('POST', '/api/admin/content', { type: 'material', slug: 'reguler-x', data: { materialId: 'reguler', description: '', highlights: [], images: [], jersey: 1 } });
    assert.equal(mat.status, 400);
  });

  it('a material must exist in the price configuration; media must exist and not be deleted', async () => {
    assert.equal((await call('POST', '/api/admin/content', { type: 'material', slug: 'nope', data: { materialId: 'top-tier', description: '', highlights: [], images: [] } })).status, 400);
    assert.equal((await call('POST', '/api/admin/content', { type: 'product', slug: 'ghost-img', data: product({ images: [{ mediaId: crypto.randomUUID(), role: 'main' }] }) })).status, 400);
    const mediaId = await uploadImage();
    await h.pool.query('UPDATE media SET deleted_at = UTC_TIMESTAMP(3) WHERE id = ?', [mediaId]);
    assert.equal((await call('POST', '/api/admin/content', { type: 'product', slug: 'deleted-img', data: product({ images: [{ mediaId, role: 'main' }] }) })).status, 400);
  });

  it('only static SVG paths are accepted as vector files; contact has one entry and a valid WhatsApp number', async () => {
    for (const v of ['/media/../.env.svg', 'https://evil.test/a.svg', '/media/a.svg.png', '/etc/passwd']) {
      assert.equal((await call('POST', '/api/admin/content', { type: 'product', slug: 'vec', data: product({ vectorFile: v }) })).status, 400, v);
    }
    const contact = { whatsapp: '6289654269940', instagram: 'insafisports', email: '', address: '', hours: '' };
    assert.equal((await call('POST', '/api/admin/content', { type: 'contact', slug: 'kedua', data: contact })).status, 400, 'slug must be "utama"');
    assert.equal((await call('POST', '/api/admin/content', { type: 'contact', slug: 'utama', data: { ...contact, whatsapp: '0896-5426' } })).status, 400);
  });

  it('duplicate slug in the same type is 409', async () => {
    await create('product', 'dupe', product({ name: 'Dupe' }));
    assert.equal((await call('POST', '/api/admin/content', { type: 'product', slug: 'dupe', data: product() })).status, 409);
  });
});

describe('public endpoint', () => {
  it('serves published content only, with images resolved and nothing internal', async () => {
    const mediaId = await uploadImage('Kaos tim, tampak samping');
    const item = await create('portfolio', 'karya-1', { title: 'Karya Satu', sport: 'Futsal', tag: '', description: '', date: '2026-11-01', images: [{ mediaId, role: 'main' }] });
    await call('POST', `/api/admin/content/${item.id}/publish`, { revision: 1 });
    await call('PUT', `/api/admin/content/${item.id}/draft`, { baseRevision: 1, data: { title: 'DRAF-RAHASIA', sport: '', tag: '', description: '', date: '', images: [{ mediaId, role: 'main' }] } });

    const res = await publicContent();
    const body = res.body;
    const karya = res.json().portfolio.find((p: Json) => p.slug === 'karya-1');
    assert.equal(karya.title, 'Karya Satu');
    assert.equal(karya.images[0].alt, 'Kaos tim, tampak samping');
    assert.match(karya.images[0].src, /^\/media\/[a-f0-9]{16}\/\d+\.webp$/);
    assert.ok(karya.images[0].width > 0 && karya.images[0].variants.length > 0);
    for (const secret of ['DRAF-RAHASIA', 'created_by', 'createdBy', 'revision', 'mediaId', mediaId, 'originalName', 'No. Rekening', 'password', 'archived']) {
      assert.ok(!body.includes(secret), `public body must not contain "${secret}"`);
    }
  });

  it('prices come straight from the order configuration (public fields only)', async () => {
    const cfg = (await call('GET', '/api/admin/bootstrap')).json.config;
    const pricing = (await publicContent()).json().pricing;
    assert.equal(pricing.priceLabel, cfg.priceLabel);
    assert.deepEqual(pricing.materials.find((m: Json) => m.id === 'reguler'), { id: 'reguler', name: 'Reguler', fabrics: ['Milano', 'Brazil', 'Waffle'], jersey: 87000, pants: 34000 });
    assert.ok(!JSON.stringify(pricing).includes('merchant') && !JSON.stringify(pricing).includes('bank'));
  });

  it('is cacheable by proxies (public, max-age, ETag/304) and never sets or depends on a cookie', async () => {
    const anon = await publicContent();
    assert.equal(anon.statusCode, 200);
    assert.match(String(anon.headers['cache-control']), /^public, max-age=60/);
    assert.equal(anon.headers['set-cookie'], undefined);
    const etag = String(anon.headers.etag);
    assert.match(etag, /^"[a-f0-9]{16,}"$/);
    assert.equal((await publicContent({ 'if-none-match': etag })).statusCode, 304);

    // With the admin cookie the response must be byte-identical and still carry no Set-Cookie, so a shared cache can
    // store it without leaking anything per-user.
    const withCookie = await publicContent({ cookie: boss });
    assert.equal(withCookie.body, anon.body);
    assert.equal(withCookie.headers['set-cookie'], undefined);
    assert.equal(withCookie.headers.etag, anon.headers.etag);
  });


});

describe('prices: one source, history, audit with old and new values', () => {
  it('a price change in Pengaturan reaches orders and the public site at once, and is recorded with old and new value', async () => {
    const cfg = (await call('GET', '/api/admin/bootstrap')).json.config;
    const changed = structuredClone(cfg);
    changed.materials.find((m: Json) => m.id === 'reguler').jersey = 90000;
    assert.equal((await call('PUT', '/api/admin/settings', changed)).status, 200);

    assert.equal((await publicContent()).json().pricing.materials.find((m: Json) => m.id === 'reguler').jersey, 90000);
    const d = newOrder(); d.customer.name = 'Harga baru'; d.items[0]!.qty = 12;
    assert.equal((await call('POST', '/api/admin/orders', { data: d })).json.order.total, 12 * 90000);

    const audit = await lastAudit('settings_updated');
    assert.deepEqual(audit?.details.changes, [{ field: 'materials.reguler.jersey', from: 87000, to: 90000 }]);
    const revs = (await call('GET', '/api/admin/settings/revisions')).json.revisions;
    assert.ok(revs.length >= 1);
    assert.equal(revs[0].note, 'Disimpan');
  });

  it('an earlier price configuration can be restored; the restore is a new revision and is audited', async () => {
    const first = (await call('GET', '/api/admin/settings/revisions')).json.revisions.at(-1);
    const cfg = (await call('GET', '/api/admin/bootstrap')).json.config;
    const changed = structuredClone(cfg);
    changed.materials.find((m: Json) => m.id === 'premium').jersey = 95000;
    await call('PUT', '/api/admin/settings', changed);
    const current = (await call('GET', '/api/admin/bootstrap')).json.config;

    const res = await call('POST', `/api/admin/settings/revisions/${first.id}/restore`, { updatedAt: current.updatedAt });
    assert.equal(res.status, 200, JSON.stringify(res.json));
    const pricing = (await publicContent()).json().pricing;
    assert.equal(pricing.materials.find((m: Json) => m.id === 'premium').jersey, 92000);
    assert.equal(pricing.materials.find((m: Json) => m.id === 'reguler').jersey, 90000, 'restored to that revision exactly');
    const audit = await lastAudit('settings_restored');
    assert.deepEqual(audit?.details.changes, [{ field: 'materials.premium.jersey', from: 95000, to: 92000 }]);
    assert.equal(audit?.details.fromRevision, first.id);
    assert.match((await call('GET', '/api/admin/settings/revisions')).json.revisions[0].note, new RegExp(`#${first.id}`));
    // a stale restore (someone saved meanwhile) is refused
    assert.equal((await call('POST', `/api/admin/settings/revisions/${first.id}/restore`, { updatedAt: current.updatedAt })).status, 409);
  });
});

describe('media in use cannot be deleted', () => {
  it('refuses to delete an image used by a draft or a published item; allows it once nothing uses it', async () => {
    const mediaId = await uploadImage('Foto produk dipakai konten');
    const item = await create('product', 'uses-img', product({ name: 'Pakai Gambar', images: [{ mediaId, role: 'main' }] }));
    const blocked = await call('DELETE', `/api/admin/media/${mediaId}`);
    assert.equal(blocked.status, 409, JSON.stringify(blocked.json));
    assert.match(blocked.json.error, /uses-img/);
    await call('PATCH', `/api/admin/content/${item.id}`, { archived: true });
    assert.equal((await call('DELETE', `/api/admin/media/${mediaId}`)).status, 200);
  });
});

describe('database privileges', () => {
  it('history tables are append-only for the runtime account', async () => {
    for (const sql of ['UPDATE content_revisions SET note = note', 'DELETE FROM content_revisions', 'UPDATE settings_revisions SET note = note', 'DELETE FROM settings_revisions', 'DELETE FROM content_items']) {
      await assert.rejects(h.pool.query(sql), (e: { code?: string }) => e.code === 'ER_TABLEACCESS_DENIED_ERROR', sql);
    }
  });
});

describe('media lookup by id for the content editor', () => {
  it('returns exactly the requested live images and refuses malformed lists', async () => {
    const a = await uploadImage('Gambar A untuk editor');
    const b = await uploadImage('Gambar B untuk editor');
    const res = await call('GET', `/api/admin/media?ids=${a},${b},${crypto.randomUUID()}`);
    assert.equal(res.status, 200);
    assert.deepEqual(res.json.items.map((m: Json) => m.id).sort(), [a, b].sort());
    assert.equal((await call('GET', "/api/admin/media?ids=1%27%20OR%201%3D1")).status, 400);
    assert.equal((await call('GET', `/api/admin/media?ids=${a}`, undefined, cs)).status, 403);
  });
});

describe('review fixes (Tahap 5 security review)', () => {
  it('image alt text is plain text too (upload and edit)', async () => {
    const bytes = await sharp({ create: { width: 64, height: 64, channels: 3, background: { r: 1, g: 2, b: 3 } } }).png().toBuffer();
    const form = new FormData();
    form.append('file', new File([bytes as Uint8Array<ArrayBuffer>], 'x.png', { type: 'image/png' }));
    form.append('alt', '"><img src=x onerror=alert(1)>');
    const encoded = new Response(form);
    const up = await h.app.inject({ method: 'POST', url: '/api/admin/media', headers: { origin: config.ALLOWED_ORIGIN, cookie: boss, 'content-type': encoded.headers.get('content-type') ?? '' }, payload: Buffer.from(await encoded.arrayBuffer()) });
    assert.equal(up.statusCode, 400, up.body);
    const id = await uploadImage('Alt yang sah untuk diubah');
    assert.equal((await call('PATCH', `/api/admin/media/${id}`, { alt: 'java\tscript:alert(1) <b>x</b>' })).status, 400);
  });

  it('price-configuration strings shown on the site must be plain text; unknown extras never reach the public payload', async () => {
    const cfg = (await call('GET', '/api/admin/bootstrap')).json.config;
    const bad = structuredClone(cfg);
    bad.materials.find((m: Json) => m.id === 'reguler').name = 'Reguler<script>alert(1)</script>';
    assert.equal((await call('PUT', '/api/admin/settings', bad)).status, 400);
    const label = structuredClone(cfg);
    label.priceLabel = '<img src=x onerror=alert(1)>';
    assert.equal((await call('PUT', '/api/admin/settings', label)).status, 400);
    const extra = structuredClone(cfg);
    extra.extras = { ...extra.extras, evil: 5 };
    await call('PUT', '/api/admin/settings', extra);
    const body = (await publicContent()).body;
    assert.ok(!body.includes('evil') && !body.includes('<script'), 'public pricing only carries known, plain fields');
  });

  it('restoring a price revision restores prices only; profile/bank changes are audited with old and new values', async () => {
    const cfg = (await call('GET', '/api/admin/bootstrap')).json.config;
    const first = structuredClone(cfg);
    first.materials.find((m: Json) => m.id === 'premium').jersey = 93000;
    await call('PUT', '/api/admin/settings', first);
    const revId = (await call('GET', '/api/admin/settings/revisions')).json.revisions[0].id;

    const now = (await call('GET', '/api/admin/bootstrap')).json.config;
    const bank = structuredClone(now);
    bank.merchant.bank = 'Bank : BARU\nNo. Rekening : 123';
    bank.materials.find((m: Json) => m.id === 'premium').jersey = 94000;
    await call('PUT', '/api/admin/settings', bank);
    const audit = await lastAudit('settings_updated');
    assert.ok(audit?.details.changes.some((c: Json) => c.field === 'merchant.bank' && c.to === 'Bank : BARU\nNo. Rekening : 123'), JSON.stringify(audit?.details.changes));

    const current = (await call('GET', '/api/admin/bootstrap')).json.config;
    assert.equal((await call('POST', `/api/admin/settings/revisions/${revId}/restore`, { updatedAt: current.updatedAt })).status, 200);
    const after = (await call('GET', '/api/admin/bootstrap')).json.config;
    assert.equal(after.materials.find((m: Json) => m.id === 'premium').jersey, 93000, 'price restored');
    assert.equal(after.merchant.bank, 'Bank : BARU\nNo. Rekening : 123', 'bank account NOT rolled back by a price restore');
  });

  it('the public payload is served from memory and refreshed on every change (publish, alt edit, price save)', async () => {
    const item = await create('product', 'cache-check', product({ name: 'Cache Satu' }));
    await call('POST', `/api/admin/content/${item.id}/publish`, { revision: 1 });
    const first = await publicContent();
    assert.equal((await publicContent({ 'if-none-match': String(first.headers.etag) })).statusCode, 304);
    await call('PUT', `/api/admin/content/${item.id}/draft`, { baseRevision: 1, data: product({ name: 'Cache Dua' }) });
    await call('POST', `/api/admin/content/${item.id}/publish`, { revision: 2 });
    const second = await publicContent();
    assert.notEqual(second.headers.etag, first.headers.etag);
    assert.equal(second.json().products.find((p: Json) => p.slug === 'cache-check').name, 'Cache Dua');
    assert.match(String(second.headers['cache-control']), /stale-while-revalidate=30\b/);
  });

  it('a repeated ids parameter is a 400, not a server error', async () => {
    assert.equal((await call('GET', '/api/admin/media?ids=a&ids=b')).status, 400);
  });

  it('javascript: split by a tab or newline is still refused', async () => {
    for (const v of ['java\tscript:alert(1)', 'java\nscript:alert(1)', 'jav&#x09;ascript:alert(1)']) {
      assert.equal((await call('POST', '/api/admin/content', { type: 'product', slug: 'tab-js', data: product({ description: v }) })).status, 400, JSON.stringify(v));
    }
  });
});

describe('review fixes (Tahap 5 code review)', () => {
  it('"publish all drafts" does not bring back an item that was taken off the site on purpose', async () => {
    const item = await create('product', 'taken-down', product({ name: 'Diturunkan' }));
    await call('POST', `/api/admin/content/${item.id}/publish`, { revision: 1 });
    const down = await call('POST', `/api/admin/content/${item.id}/unpublish`, {});
    assert.equal(down.json.item.status, 'unpublished');
    await call('POST', '/api/admin/content/publish-drafts', {});
    assert.ok(!(await publicContent()).json().products.some((p: Json) => p.slug === 'taken-down'), 'still off the site');
    assert.equal((await call('POST', `/api/admin/content/${item.id}/publish`, { revision: 1 })).status, 200, 'an explicit publish brings it back');
  });

  it('a product pointing at a material that is no longer in the price configuration gets an empty materialId publicly', async () => {
    const item = await create('product', 'mat-ref', product({ name: 'Mat Ref', materialId: 'premium' }));
    await call('POST', `/api/admin/content/${item.id}/publish`, { revision: 1 });
    const cfg = (await call('GET', '/api/admin/bootstrap')).json.config;
    const off = structuredClone(cfg);
    off.materials.find((m: Json) => m.id === 'premium').active = false;
    assert.equal((await call('PUT', '/api/admin/settings', off)).status, 200);
    assert.equal((await publicContent()).json().products.find((p: Json) => p.slug === 'mat-ref').materialId, '');
    const on = (await call('GET', '/api/admin/bootstrap')).json.config;
    on.materials.find((m: Json) => m.id === 'premium').active = true;
    await call('PUT', '/api/admin/settings', on);
  });

  it('the size limit is really enforced: a small publish fits, a big one under the same limit is refused', async () => {
    const baseline = Buffer.byteLength((await publicContent()).body);
    const limited = await buildApp({ ...config, DATA_DIR: h.dataDir, CONTENT_MAX_PUBLIC_BYTES: baseline + 1200 }, h.pool);
    try {
      const pub = (id: string) => limited.inject({ method: 'POST', url: `/api/admin/content/${id}/publish`, headers: { origin: config.ALLOWED_ORIGIN, cookie: boss, 'content-type': 'application/json' }, payload: JSON.stringify({ revision: 1 }) });
      const small = await create('product', 'fits', product({ name: 'Kecil' }));
      assert.equal((await pub(small.id)).statusCode, 200, 'small item fits');
      const big = await create('product', 'too-big-2', product({ name: 'Besar', description: 'x'.repeat(1500) }));
      assert.equal((await pub(big.id)).statusCode, 413);
    } finally {
      await limited.close();
    }
  });
});
