// Server-only: fills the CMS from backend/seed/content.json (extracted from the website's src/lib) and publishes it,
// so the public site is not empty. Idempotent: an entry whose type+slug already exists is left untouched.
// Images are READ from the website's public folder and go through the normal media pipeline; nothing there is modified.
//   npm run seed-content -- [--website-dir <path to the website root>]
import { readFile } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { RowDataPacket } from 'mysql2/promise';
import { writeAudit } from '../audit.ts';
import { loadConfig, type Config } from '../config.ts';
import { recordSettingsSave } from '../content/settings-history.ts';
import { createContentService } from '../content/service.ts';
import type { PriceConfig } from '../content/pricing.ts';
import { contentHash } from '../media/process.ts';
import { storeImage } from '../media/routes.ts';
import { createPool, type Pool } from '../db.ts';
import { OrderDb } from '../orders/db.ts';
import * as orders from '../orders/service.js';

const OLD_PROFILE_WHATSAPP = '6285161302226'; // shipped default before the owner chose the website number (Tahap 5)

type SeedImage = { path: string; alt: string; role?: string; caption?: string };
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- seed documents are validated by the content schemas
type SeedDoc = Record<string, any>;
type Seed = { items: Record<string, { slug: string; sort?: number; data: SeedDoc }[]> };

export const SEED_FILE = new URL('../../seed/content.json', import.meta.url);
export type { Seed };

export const seedContent = async (
  pool: Pool,
  config: Config,
  websiteDir: string,
  { seed, log = () => {} }: { seed?: Seed; log?: (line: string) => void } = {},
) => {
  seed ??= JSON.parse(await readFile(SEED_FILE, 'utf8')) as Seed;
  const content = createContentService(pool, config.CONTENT_MAX_PUBLIC_BYTES);
  const publicRoot = resolve(websiteDir, 'public');
  const stats = { created: 0, resumed: 0, skipped: 0, imagesStored: 0, imagesReused: 0 };

  // One media row per distinct file; the same file used twice (or seeded twice) is reused by content hash. The map holds
  // the pending promise, so two parallel uses of one path wait for the same upload instead of both storing it.
  const mediaByPath = new Map<string, Promise<string>>();
  const mediaFor = (img: SeedImage): Promise<string> => {
    let pending = mediaByPath.get(img.path);
    if (!pending) {
      pending = storeOrReuse(img);
      mediaByPath.set(img.path, pending);
    }
    return pending;
  };
  const storeOrReuse = async (img: SeedImage): Promise<string> => {
    const file = resolve(publicRoot, `.${img.path}`);
    if (!file.startsWith(publicRoot + sep) || !/^\/media\/[\w./-]+\.(png|webp|jpe?g)$/i.test(img.path)) throw new Error(`Unexpected image path ${img.path}`);
    const bytes = await readFile(file); // read-only
    const [rows] = await pool.query<RowDataPacket[]>('SELECT id FROM media WHERE hash = ? AND deleted_at IS NULL LIMIT 1', [contentHash(bytes)]);
    let id = rows[0]?.id as string | undefined;
    if (id) stats.imagesReused++;
    else {
      id = (await storeImage(pool, config, { bytes, name: img.path.split('/').pop()!, alt: img.alt, actorId: null })).id;
      stats.imagesStored++;
      if (stats.imagesStored % 20 === 0) log(`  ${stats.imagesStored} images processed...`);
    }
    return id;
  };
  const resolveImages = async (data: SeedDoc): Promise<SeedDoc> => {
    const out: SeedDoc = { ...data };
    if (Array.isArray(data.images)) out.images = await Promise.all(data.images.map(async (i: SeedImage) => ({ mediaId: await mediaFor(i), role: i.role ?? 'main' })));
    if ('hero' in data) out.hero = data.hero ? { mediaId: await mediaFor(data.hero), role: data.hero.role ?? 'main' } : null;
    if (Array.isArray(data.gallery)) out.gallery = await Promise.all(data.gallery.map(async (g: SeedImage) => ({ mediaId: await mediaFor(g), caption: g.caption ?? '' })));
    return out;
  };

  for (const [type, items] of Object.entries(seed.items)) {
    for (const entry of items) {
      const [exists] = await pool.query<RowDataPacket[]>(
        `SELECT i.id, i.published_revision, i.unpublished_at, i.latest_revision, r.note FROM content_items i
         JOIN content_revisions r ON r.item_id = i.id AND r.revision = 1 WHERE i.type = ? AND i.slug = ?`,
        [type, entry.slug],
      );
      const found = exists[0];
      // Created by an earlier seed whose publish failed (never published, never taken down, untouched since): finish it.
      if (found && found.published_revision === null && found.unpublished_at === null && found.latest_revision === 1 && found.note === 'Seed dari website') {
        await content.publish(null, found.id, { revision: 1 });
        stats.resumed++;
        continue;
      }
      if (found) { stats.skipped++; continue; }
      const { item } = await content.create(null, { type, slug: entry.slug, sortOrder: entry.sort ?? 0, data: await resolveImages(entry.data), note: 'Seed dari website' });
      await content.publish(null, item.id, { revision: 1 });
      stats.created++;
    }
  }

  // Owner decision: the business profile uses the same WhatsApp number as the public contact. Only the old shipped
  // default is replaced; a number someone typed in Pengaturan is left alone (the UI then shows a mismatch warning).
  const orderDb = new OrderDb(pool);
  const before = (await orders.getConfig(orderDb)) as PriceConfig & { merchant: { contact: string } };
  const [contact] = await pool.query<RowDataPacket[]>(
    "SELECT JSON_VALUE(r.data, '$.whatsapp') AS wa FROM content_items i JOIN content_revisions r ON r.item_id = i.id AND r.revision = i.published_revision WHERE i.type = 'contact' AND i.slug = 'utama'",
  );
  let profileAligned = false;
  if (contact[0]?.wa && before.merchant.contact === OLD_PROFILE_WHATSAPP) {
    const result = await orders.saveSettings(orderDb, { ...before, merchant: { ...before.merchant, contact: contact[0].wa } });
    await recordSettingsSave(pool, { actorUserId: null, ip: null, before, after: result.config, note: 'Seed: WhatsApp profil usaha = kontak publik', action: 'settings_updated' });
    profileAligned = true;
  }

  await writeAudit(pool, { actorUserId: null, action: 'content_seeded', entity: 'content', entityId: 'seed', ip: null, details: { via: 'cli', ...stats, profileAligned } });
  return { ...stats, profileAligned };
};

if (import.meta.main) {
  const args = process.argv.slice(2);
  const at = args.indexOf('--website-dir');
  const websiteDir = at >= 0 && args[at + 1] ? args[at + 1]! : fileURLToPath(new URL('../../../', import.meta.url));
  const config = loadConfig();
  const pool = createPool(config, 'app');
  try {
    console.log(`Seeding content from ${join(websiteDir, 'public')} (read-only)...`);
    const result = await seedContent(pool, config, websiteDir, { log: (line) => console.log(line) });
    console.log(`Done: ${result.created} created and published, ${result.skipped} already existed, ${result.imagesStored} images stored, ${result.imagesReused} reused.`);
    if (result.profileAligned) console.log('Business profile WhatsApp aligned with the public contact.');
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
