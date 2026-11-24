import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import sharp from 'sharp';
import { config, PASSWORD, sessionCookie, setup, totpNow, type Harness } from './helpers.ts';

let h: Harness;
let boss: string;
let cs: string;
let mediaRoot = '';

before(async () => {
  // A 1.5 MP ceiling keeps the "bomb" test cheap; the real default is 80 MP.
  h = await setup({ MEDIA_MAX_PIXELS: 1_500_000 });
  mediaRoot = join(h.dataDir, 'media');
  boss = await sessionCookie(h.app, { username: 'boss', password: PASSWORD, otp: totpNow() });
  cs = await sessionCookie(h.app, { username: 'cs1', password: PASSWORD });
});
after(async () => { await h.close(); });

const upload = async (bytes: Uint8Array, opts: { name?: string; type?: string; alt?: string | null; cookie?: string } = {}) => {
  const form = new FormData();
  form.append('file', new File([bytes as Uint8Array<ArrayBuffer>], opts.name ?? 'foto.jpg', { type: opts.type ?? 'image/jpeg' }));
  if (opts.alt !== null) form.append('alt', opts.alt ?? 'Jersey tim futsal biru');
  const encoded = new Response(form);
  const res = await h.app.inject({
    method: 'POST',
    url: '/api/admin/media',
    headers: { origin: config.ALLOWED_ORIGIN, cookie: opts.cookie ?? boss, 'content-type': encoded.headers.get('content-type') ?? '' },
    payload: Buffer.from(await encoded.arrayBuffer()),
  });
  return { status: res.statusCode, json: res.json() as Record<string, any> }; // eslint-disable-line @typescript-eslint/no-explicit-any
};
const api = (method: 'GET' | 'PATCH' | 'DELETE', url: string, cookie = boss, payload?: unknown) =>
  h.app.inject({ method, url, headers: { origin: config.ALLOWED_ORIGIN, cookie, ...(payload ? { 'content-type': 'application/json' } : {}) }, payload: payload ? JSON.stringify(payload) : undefined });

/** A photo-like JPEG (noise, so it does not compress to nothing), optionally with EXIF that must not survive. */
const jpeg = (width: number, height: number, exif = false) => {
  let img = sharp({ create: { width, height, channels: 3, background: { r: 40, g: 90, b: 160 } } });
  if (exif) img = img.withExif({ IFD0: { ImageDescription: 'RAHASIA-LOKASI-RUMAH', Copyright: 'pemilik-pribadi' } });
  return img.jpeg({ quality: 90 }).toBuffer();
};

describe('upload pipeline', () => {
  it('makes responsive WebP + AVIF variants, never upscales, and the largest is the original width', async () => {
    const res = await upload(await jpeg(1200, 800));
    assert.equal(res.status, 201, JSON.stringify(res.json));
    const m = res.json.media;
    assert.deepEqual(m.variants.map((v: { width: number }) => v.width), [480, 960, 1200]);
    assert.equal(m.width, 1200);
    assert.match(m.src, /^\/media\/[a-f0-9]{16}\/1200\.webp$/);
    assert.equal(m.alt, 'Jersey tim futsal biru');
    const small = await upload(await jpeg(300, 200));
    assert.deepEqual(small.json.media.variants.map((v: { width: number }) => v.width), [300], 'a small image is not enlarged');
  });

  it('strips EXIF and every other metadata from the public files, but keeps the original private', async () => {
    const original = await jpeg(1000, 700, true);
    assert.match(String((await sharp(original).metadata()).exif?.toString('latin1')), /RAHASIA-LOKASI-RUMAH/, 'fixture really has EXIF');
    const { json } = await upload(original, { name: 'dari-hp.jpg' });
    const hash = json.media.src.split('/')[2];
    for (const file of await readdir(join(mediaRoot, 'public', hash))) {
      const bytes = await readFile(join(mediaRoot, 'public', hash, file));
      const meta = await sharp(bytes).metadata();
      assert.equal(meta.exif, undefined, `${file} must carry no EXIF`);
      assert.ok(!bytes.includes(Buffer.from('RAHASIA-LOKASI-RUMAH')), `${file} leaks the description`);
    }
    // the original is kept for print/archive, outside the public folder
    const kept = await readFile(join(mediaRoot, 'originals', json.media.id));
    assert.ok(kept.equals(original));
    assert.deepEqual(await readdir(join(mediaRoot, 'public', hash)), ['1000.avif', '1000.webp', '480.avif', '480.webp', '960.avif', '960.webp']);
  });

  it('applies the EXIF orientation instead of copying it', async () => {
    const sideways = await sharp({ create: { width: 800, height: 400, channels: 3, background: '#888' } }).jpeg().withMetadata({ orientation: 6 }).toBuffer();
    const { json } = await upload(sideways);
    assert.equal(json.media.width, 400, 'a portrait-by-orientation photo is stored as portrait');
    assert.equal(json.media.height, 800);
  });
});

describe('what gets refused', () => {
  it('rejects SVG, GIF, text, scripts and truncated files, whatever their name or declared type says', async () => {
    const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    assert.equal((await upload(svg, { name: 'x.jpg', type: 'image/jpeg' })).status, 400, 'SVG as JPG');
    assert.equal((await upload(svg, { name: 'x.svg', type: 'image/svg+xml' })).status, 400, 'SVG as SVG');
    const gif = await sharp({ create: { width: 10, height: 10, channels: 3, background: '#fff' } }).gif().toBuffer();
    assert.equal((await upload(gif, { name: 'x.gif', type: 'image/gif' })).status, 400, 'GIF');
    assert.equal((await upload(new TextEncoder().encode('#!/bin/sh\nrm -rf /'), { name: 'x.jpg' })).status, 400, 'script');
    const good = await jpeg(900, 600);
    assert.equal((await upload(good.subarray(0, 300), { name: 'rusak.jpg' })).status, 400, 'truncated JPEG');
  });

  it('rejects a decompression bomb by pixel count before decoding it', async () => {
    const huge = await sharp({ create: { width: 3000, height: 1000, channels: 3, background: '#000' } }).png({ compressionLevel: 9 }).toBuffer();
    assert.ok(huge.length < 100_000, 'tiny on disk, huge in memory: the classic bomb');
    const res = await upload(huge, { name: 'bom.png', type: 'image/png' });
    assert.equal(res.status, 413, JSON.stringify(res.json));
    assert.match(res.json.error, /megapiksel/);
  });

  it('requires alt text', async () => {
    assert.equal((await upload(await jpeg(600, 400), { alt: null })).status, 400);
    assert.equal((await upload(await jpeg(600, 400), { alt: '  ' })).status, 400);
    assert.equal((await upload(await jpeg(600, 400), { alt: 'ab' })).status, 400);
  });

  it('refused uploads leave nothing behind on disk or in the database', async () => {
    const [[before_]] = await h.pool.query<import('mysql2/promise').RowDataPacket[]>('SELECT COUNT(*) AS n FROM media');
    const files = (await readdir(join(mediaRoot, 'originals'))).length;
    await upload(new TextEncoder().encode('not an image'));
    const [[after_]] = await h.pool.query<import('mysql2/promise').RowDataPacket[]>('SELECT COUNT(*) AS n FROM media');
    assert.equal(after_!.n, before_!.n);
    assert.equal((await readdir(join(mediaRoot, 'originals'))).length, files);
  });
});

describe('who may do what', () => {
  it('CS and anonymous visitors cannot upload, list, edit or delete', async () => {
    const good = await jpeg(600, 400);
    assert.equal((await upload(good, { cookie: cs })).status, 403);
    assert.equal((await upload(good, { cookie: '' })).status, 401);
    const { json } = await upload(good);
    const id = json.media.id;
    for (const [method, url, body] of [['GET', '/api/admin/media', undefined], ['PATCH', `/api/admin/media/${id}`, { alt: 'diubah CS' }], ['DELETE', `/api/admin/media/${id}`, undefined]] as const) {
      assert.equal((await api(method, url, cs, body)).statusCode, 403, `CS ${method}`);
      assert.equal((await api(method, url, '', body)).statusCode, 401, `anonymous ${method}`);
    }
    assert.equal(((await api('GET', '/api/admin/media')).json() as { items: { id: string; alt: string }[] }).items.find((i) => i.id === id)?.alt, 'Jersey tim futsal biru');
  });
});

describe('public serving', () => {
  it('serves variants without login, cached for a year, with the right type, and nothing else', async () => {
    const { json } = await upload(await jpeg(1000, 700));
    const [, , hash] = json.media.src.split('/') as string[];
    const webp = await h.app.inject({ method: 'GET', url: `/media/${hash}/480.webp` });
    assert.equal(webp.statusCode, 200);
    assert.equal(webp.headers['content-type'], 'image/webp');
    assert.equal(webp.headers['cache-control'], 'public, max-age=31536000, immutable');
    assert.equal((await sharp(webp.rawPayload).metadata()).format, 'webp');
    assert.equal((await h.app.inject({ method: 'GET', url: `/media/${hash}/480.avif` })).headers['content-type'], 'image/avif');
    // the private original is not reachable by any public path
    for (const url of [`/media/${hash}/original`, `/media/${hash}/..%2F..%2Foriginals%2F${json.media.id}`, `/media/..%2F${hash}/480.webp`, `/media/${hash}/480.webp.php`, `/media/${hash}/9999999.webp`, `/media/zzzz/480.webp`]) {
      assert.equal((await h.app.inject({ method: 'GET', url })).statusCode, 404, url);
    }
  });

  it('delete removes the public files but keeps the private original; shared content survives until its last copy goes', async () => {
    const bytes = await jpeg(800, 500);
    const a = (await upload(bytes)).json.media;
    const b = (await upload(bytes)).json.media; // identical bytes: same hash, same public folder
    assert.equal(a.src, b.src);
    assert.equal((await api('DELETE', `/api/admin/media/${a.id}`)).statusCode, 200);
    assert.equal((await h.app.inject({ method: 'GET', url: a.src })).statusCode, 200, 'the other copy still uses the files');
    assert.equal((await api('DELETE', `/api/admin/media/${b.id}`)).statusCode, 200);
    assert.equal((await h.app.inject({ method: 'GET', url: a.src })).statusCode, 404);
    assert.ok((await stat(join(mediaRoot, 'originals', b.id))).isFile(), 'original is retained, recoverable');
    assert.equal((await api('DELETE', `/api/admin/media/${b.id}`)).statusCode, 404, 'already deleted');
    assert.equal((await api('PATCH', `/api/admin/media/${b.id}`, boss, { alt: 'tidak ada' })).statusCode, 404);
  });

  it('alt text can be corrected and every change is audited', async () => {
    const { json } = await upload(await jpeg(700, 500));
    const res = await api('PATCH', `/api/admin/media/${json.media.id}`, boss, { alt: 'Jersey merah dari depan' });
    assert.equal((res.json() as { media: { alt: string } }).media.alt, 'Jersey merah dari depan');
    const [rows] = await h.pool.query<import('mysql2/promise').RowDataPacket[]>("SELECT action FROM audit_log WHERE entity = 'media' AND entity_id = ? ORDER BY id", [json.media.id]);
    assert.deepEqual(rows.map((r) => r.action), ['media_uploaded', 'media_alt_changed']);
  });
});
