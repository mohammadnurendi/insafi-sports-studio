import { createHash, randomUUID } from 'node:crypto';
import { mkdir, rename, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';
import sharp, { type Metadata } from 'sharp';

const MAX_WIDTH = 2400;
/** Widths of the generated variants (never larger than the original: no upscaling). */
export const STANDARD_WIDTHS = [480, 960, 1600, MAX_WIDTH] as const;

export class MediaError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export type ImageInfo = { mime: string; width: number; height: number };

const MIME_BY_FORMAT: Record<string, string> = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

/**
 * Decides what a file really is from its bytes (never from its name or declared type) and applies the limits.
 * Accepts still JPEG, PNG, WebP and AVIF only; SVG (can carry script), GIF/animations, TIFF, HEIC are refused.
 */
export const inspectImage = async (bytes: Buffer, maxPixels: number): Promise<ImageInfo> => {
  const tooBig = () => new MediaError(`Resolusi terlalu besar (maksimal ${Math.round(maxPixels / 1e6)} megapiksel).`, 413);
  const unreadable = (error: unknown): MediaError =>
    /pixel limit/i.test(String((error as Error).message)) ? tooBig() : new MediaError('File bukan gambar yang valid atau rusak.');
  let meta: Metadata;
  try {
    meta = await sharp(bytes, { limitInputPixels: maxPixels }).metadata();
  } catch (error) {
    throw unreadable(error);
  }
  const mime = meta.format === 'heif' && meta.compression === 'av1' ? 'image/avif' : MIME_BY_FORMAT[meta.format ?? ''];
  if (!mime) throw new MediaError('Gunakan gambar JPG, PNG, WebP, atau AVIF.');
  if ((meta.pages ?? 1) > 1) throw new MediaError('Gambar animasi tidak didukung.');
  if (!meta.width || !meta.height) throw new MediaError('Ukuran gambar tidak terbaca.');
  // The header is read without decoding, so the pixel limit must be checked here, before any real work happens.
  if (meta.width * meta.height > maxPixels) throw tooBig();
  // The header can be intact while the pixel data is cut off. Decode once now (strict, shrink-on-load keeps it cheap)
  // so a damaged file is refused here with a clear message instead of failing halfway through variant generation.
  try {
    await sharp(bytes, { limitInputPixels: maxPixels }).resize({ width: 16 }).raw().toBuffer();
  } catch (error) {
    throw unreadable(error);
  }
  const rotated = (meta.orientation ?? 1) >= 5; // EXIF orientation 5-8 swaps width and height
  return { mime, width: rotated ? meta.height : meta.width, height: rotated ? meta.width : meta.height };
};

/** Sizes to generate for an image of this width: the standard ones below it, plus the largest allowed (cap 2400). */
export const variantWidths = (width: number): number[] => {
  const top = Math.min(width, MAX_WIDTH);
  return [...STANDARD_WIDTHS.filter((w) => w < top), top];
};

export const contentHash = (bytes: Buffer): string => createHash('sha256').update(bytes).digest('hex').slice(0, 16);

const exists = (path: string): Promise<boolean> => stat(path).then(() => true, () => false);

/**
 * Writes `<publicDir>/<hash>/<width>.webp|avif`. Each file is re-encoded from the pixels, so EXIF/GPS and any other
 * embedded metadata are gone, and the colour profile is normalised to sRGB. Idempotent: the same bytes reuse the folder.
 * Written to a temp folder first and renamed into place, so a crash never leaves a half-written public folder.
 */
export const writeVariants = async (bytes: Buffer, hash: string, widths: number[], publicDir: string, maxPixels: number): Promise<void> => {
  const finalDir = join(publicDir, hash);
  if (await exists(finalDir)) return;
  await mkdir(publicDir, { recursive: true });
  const tmpDir = join(publicDir, `.tmp-${randomUUID()}`);
  await mkdir(tmpDir);
  try {
    for (const width of widths) {
      const pipeline = () => sharp(bytes, { limitInputPixels: maxPixels }).rotate().resize({ width, withoutEnlargement: true });
      await pipeline().webp({ quality: 82 }).toFile(join(tmpDir, `${width}.webp`));
      await pipeline().avif({ quality: 50, effort: 4 }).toFile(join(tmpDir, `${width}.avif`));
    }
    await rename(tmpDir, finalDir);
  } catch (error) {
    await rm(tmpDir, { recursive: true, force: true });
    if (await exists(finalDir)) return; // lost a race with an identical upload: fine, the content is the same
    throw error;
  }
};
