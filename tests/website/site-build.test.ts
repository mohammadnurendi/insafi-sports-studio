// End-to-end against the real build (.output, from `npm run build`): a fake backend serves hostile CMS text, the website
// server renders it. Checks escaping, headers, draft preview, the content fallback and the 503 page.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, type Server } from 'node:http';
import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sampleContent } from './fixtures.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));
const entry = join(root, '.output/server/index.mjs');
const GOOD_TOKEN = `${'a'.repeat(40)}.${'b'.repeat(43)}`;
const SCRIPT = '<script>alert("xss")</script>';
const IMG = '<img src=x onerror=alert(1)>';

const published = () => {
  const c = sampleContent();
  const design = c.products.find((p) => p.kind === 'Pilihan Desain' && !p.fullKit)!;
  design.name = `${SCRIPT}Desain`;
  c.pages.katalog = { name: 'Katalog', title: `${IMG} Katalog`, intro: `Baris satu ${SCRIPT}\njavascript:alert(1)`, hero: null, sections: [], gallery: [] };
  return c;
};
const drafts = () => {
  const c = published();
  c.pages.katalog!.title = 'DRAF BELUM TERBIT';
  return c;
};

let api: Server;
let apiPort = 0;
let apiCalls: { url: string; token?: string; cookie?: string }[] = [];
const children: ChildProcess[] = [];
const temp = mkdtempSync(join(tmpdir(), 'insafi-site-'));

const freePort = () =>
  new Promise<number>((resolve) => {
    const s = createServer().listen(0, '127.0.0.1', () => {
      const { port } = s.address() as { port: number };
      s.close(() => resolve(port));
    });
  });

const startSite = async (apiOrigin: string, cacheFile: string) => {
  const port = await freePort();
  const child = spawn(process.execPath, [entry], {
    env: { ...process.env, HOST: '127.0.0.1', PORT: String(port), API_ORIGIN: apiOrigin, CONTENT_CACHE_FILE: cacheFile },
    stdio: 'pipe',
  });
  children.push(child);
  let log = '';
  child.stdout!.on('data', (d) => (log += d));
  child.stderr!.on('data', (d) => (log += d));
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 100; i++) {
    try {
      await fetch(base + '/kalkulator/index.html');
      return { base, log: () => log };
    } catch {
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  throw new Error('website did not start: ' + log);
};

let site: { base: string; log: () => string };

before(async () => {
  assert.ok(existsSync(entry), 'run `npm run build` before the website tests');
  api = createServer((req, res) => {
    apiCalls.push({ url: req.url!, token: req.headers['x-preview-token'] as string | undefined, cookie: req.headers.cookie });
    if (req.url === '/api/public/content') {
      res.writeHead(200, { 'content-type': 'application/json', etag: '"v1"' });
      return res.end(JSON.stringify(published()));
    }
    if (req.url === '/api/public/content/preview') {
      if (req.headers['x-preview-token'] !== GOOD_TOKEN) {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end('{"error":"invalid_preview_token"}');
      }
      res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
      return res.end(JSON.stringify(drafts()));
    }
    res.writeHead(404).end();
  });
  await new Promise<void>((r) => api.listen(0, '127.0.0.1', r));
  apiPort = (api.address() as { port: number }).port;
  site = await startSite(`http://127.0.0.1:${apiPort}`, join(temp, 'content.json'));
});

after(() => {
  for (const c of children) c.kill();
  api?.close();
  rmSync(temp, { recursive: true, force: true });
});

const get = (path: string) => fetch(site.base + path, { redirect: 'manual' });

test('hostile CMS text is rendered as literal text: no script, no handler, no javascript: link', async () => {
  const html = await (await get('/katalog')).text();
  assert.ok(html.includes('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;Desain') || html.includes('&lt;script&gt;alert("xss")&lt;/script&gt;Desain'));
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt; Katalog'), 'CMS title escaped in the page');
  assert.ok(html.includes('javascript:alert(1)'), 'the text itself is shown');
  assert.ok(!html.includes(SCRIPT), 'never a live <script> from CMS text, also not in the serialized loader data');
  assert.ok(!/<img[^>]+onerror/i.test(html), 'never a live onerror attribute');
  assert.ok(!/href="\s*javascript:/i.test(html), 'never a javascript: link');
  assert.match(html, /<title>&lt;img src=x onerror=alert\(1\)&gt; Katalog — Insafi Sports<\/title>/);
});

test('every page renders with API data, one h1, security headers, short HTML cache', async () => {
  for (const path of ['/', '/katalog', '/material', '/size-chart', '/how-to-order', '/portofolio', '/contact']) {
    const res = await get(path);
    const html = await res.text();
    assert.equal(res.status, 200, path);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff', path);
    assert.equal(res.headers.get('referrer-policy'), 'strict-origin-when-cross-origin', path);
    assert.equal(res.headers.get('x-frame-options'), 'DENY', path);
    assert.equal(res.headers.get('cache-control'), 'public, max-age=60', path);
    assert.equal(res.headers.get('set-cookie'), null, path);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${path}: one h1`);
    assert.ok(html.includes('wa.me/6289654269940'), `${path}: WhatsApp from the CMS contact`);
    assert.ok(!html.includes(`127.0.0.1:${apiPort}`), `${path}: API_ORIGIN never reaches the browser`);
  }
});

test('home price table: one row per jersey class with the CMS prices', async () => {
  const html = await (await get('/')).text();
  const table = html.match(/<div class="price-table">[\s\S]*?<\/table>/)?.[0] ?? '';
  const rows = table.match(/<tr>/g)?.length ?? 0;
  assert.equal(rows, 1 + 3, 'header + Reguler, Premium, Pro');
  for (const price of ['Rp87.000', 'Rp92.000', 'Rp102.000']) assert.ok(table.includes(price), price);
  assert.ok(html.includes('Rp87.000/pcs'), 'starting price = cheapest class');
});

test('no cookies are sent to or accepted from the public API', () => {
  assert.ok(apiCalls.length > 0);
  assert.ok(apiCalls.every((c) => !c.cookie));
});

test('preview: a valid token shows drafts with no-store, noindex, no-referrer and does not fill the public copy', async () => {
  const res = await get(`/katalog?preview=${GOOD_TOKEN}`);
  const html = await res.text();
  assert.equal(res.status, 200);
  assert.ok(html.includes('DRAF BELUM TERBIT'));
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive');
  assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
  assert.match(html, /<meta name="robots" content="noindex, nofollow, noarchive"/);
  assert.ok(apiCalls.some((c) => c.url === '/api/public/content/preview' && c.token === GOOD_TOKEN), 'token sent as a header');
  assert.ok(apiCalls.every((c) => !c.url.includes(GOOD_TOKEN)), 'token never in a backend URL');
  const after = await (await get('/katalog')).text();
  assert.ok(!after.includes('DRAF BELUM TERBIT'), 'public page still shows published content');
});

test('preview: a wrong or malformed token renders the normal page with normal caching', async () => {
  for (const token of [`${'c'.repeat(40)}.${'d'.repeat(43)}`, 'not-a-token', '<script>']) {
    const res = await get(`/katalog?preview=${encodeURIComponent(token)}`);
    const html = await res.text();
    assert.equal(res.status, 200);
    assert.ok(!html.includes('DRAF BELUM TERBIT'), token);
    assert.equal(res.headers.get('cache-control'), 'public, max-age=60', token);
  }
});

test('backend down after a good copy: pages keep working from the copy (memory and disk)', async () => {
  const closed = `http://127.0.0.1:${await freePort()}`;
  // A second site that starts with the disk copy written by the first one, and a backend that is not there.
  const second = await startSite(closed, join(temp, 'content.json'));
  const res = await fetch(second.base + '/katalog');
  assert.equal(res.status, 200);
  assert.ok((await res.text()).includes('Katalog'));
});

test('backend down and no copy at all: a clear 503 page without backend details', async () => {
  const closed = `http://127.0.0.1:${await freePort()}`;
  const third = await startSite(closed, join(temp, 'none', 'content.json'));
  const res = await fetch(third.base + '/');
  const html = await res.text();
  assert.equal(res.status, 503);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.ok(html.includes('Website sedang dipelihara'));
  assert.ok(!html.includes(closed) && !/ECONNREFUSED|fetch failed|stack/i.test(html), 'no backend details');
  const prices = await fetch(third.base + '/kalkulator/harga.json');
  assert.equal(prices.status, 503);
});

test('calculator prices come from the same content copy, never cached by the browser', async () => {
  const res = await get('/kalkulator/harga.json');
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive');
  assert.deepEqual(body.pricing, published().pricing);
  const page = await get('/kalkulator/');
  assert.equal(page.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive');
  assert.equal(page.headers.get('x-frame-options'), 'DENY');
});
