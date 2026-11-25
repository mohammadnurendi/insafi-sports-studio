// Rules for the website source: CMS text never becomes HTML, prices and the WhatsApp number come only from the API,
// no third-party images or scripts, and no server secret reaches the browser bundle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const walk = (dir: string, keep: (f: string) => boolean): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path, keep) : keep(path) ? [path] : [];
  });
const code = /\.(ts|tsx|js|mjs|css|html)$/;
const src = walk(join(root, 'src'), (f) => code.test(f) && !f.endsWith('routeTree.gen.ts'));
// The calculator's own code (vendor libraries, embedded fonts and the base64 logo are not ours to scan for prices).
const calculator = ['app.js', 'pricing.js', 'invoice.js', 'index.html', 'style.css', 'invoice.css'].map((f) => join(root, 'public/kalkulator', f));
const publicFiles = walk(join(root, 'public'), (f) => code.test(f) && !f.includes(`${join('kalkulator', 'vendor')}`));

const offenders = (files: string[], pattern: RegExp) =>
  files.flatMap((f) =>
    readFileSync(f, 'utf8')
      .split('\n')
      .flatMap((line, i) => (pattern.test(line) ? [`${relative(root, f)}:${i + 1}: ${line.trim().slice(0, 120)}`] : [])),
  );

test('no dangerouslySetInnerHTML or innerHTML anywhere in src/ (and the calculator)', () => {
  assert.deepEqual(offenders([...src, ...calculator], /dangerouslySetInnerHTML|\binnerHTML\b|outerHTML|insertAdjacentHTML/), []);
});

test('no price numbers in website code: prices come from the API', () => {
  // "Rp" + an amount ("Rp0" is the invoice's empty-line placeholder), a formatted rupiah amount (87.000) or a round
  // amount written as a number (10000 .. 999000).
  assert.deepEqual(offenders([...src, ...calculator], /Rp\s?[1-9]|\b\d{1,3}\.000\b/), []);
  // Round amounts written as plain numbers: src/ only (the minified calculator has timeouts such as 15000).
  assert.deepEqual(offenders(src, /\b[1-9]\d{1,2}000\b/), []);
});

test('no WhatsApp number in website code: it comes from the CMS contact', () => {
  assert.deepEqual(offenders([...src, ...calculator], /\b62\d{8,13}\b|wa\.me\/\d/), []);
});

test('no third-party images, scripts, styles or fonts in src/ or public/', () => {
  // Own outgoing links (wa.me, instagram.com) are fine; anything loaded as a resource from another site is not.
  const external = /(?:src|href|srcset)=["']https?:|url\(\s*["']?https?:|@import\s+["']?https?:|https?:\/\/[^\s"'`)]+\.(?:png|jpe?g|gif|webp|avif|svg|js|css|woff2?)\b/i;
  const allowed = /http:\/\/www\.w3\.org\/2000\/svg/;
  const found = offenders([...src, ...publicFiles], external).filter((line) => !allowed.test(line));
  assert.deepEqual(found, []);
});

test('server-only values never reach the browser bundle', { skip: !existsSync(join(root, '.output/public/assets')) && 'build first' }, () => {
  const assets = walk(join(root, '.output/public'), (f) => /\.(js|css|html|json)$/.test(f) && !f.includes('kalkulator'));
  const leaks = offenders(assets, /API_ORIGIN|127\.0\.0\.1:3200|x-preview-token|PREVIEW_TOKEN|CONTENT_CACHE_FILE|content-cache|node:fs/);
  assert.deepEqual(leaks, []);
});
