import { z } from 'zod';

const sqlName = z.string().regex(/^[A-Za-z0-9_]+$/, 'letters, digits, underscore only');
const secret = z.string().min(16, 'at least 16 characters');
/** The placeholder in .env.example; refused so a copied example never signs real tokens. */
export const PREVIEW_SECRET_EXAMPLE = 'ganti-dengan-32-byte-acak-dalam-base64';

const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']),
    PORT: z.coerce.number().int().min(1).max(65535),
    DB_HOST: z.string().regex(/^[A-Za-z0-9.:_-]+$/),
    DB_PORT: z.coerce.number().int().min(1).max(65535),
    DB_NAME: sqlName,
    DB_APP_USER: sqlName,
    DB_APP_PASSWORD: secret,
    DB_MIGRATOR_USER: sqlName,
    DB_MIGRATOR_PASSWORD: secret,
    TOTP_ENC_KEY: z
      .string()
      .refine((v) => Buffer.from(v, 'base64').length === 32, 'must be 32 bytes, base64'),
    ALLOWED_ORIGIN: z.string().refine((v) => URL.canParse(v) && new URL(v).origin === v, 'must be an exact origin'),
    COOKIE_SECURE: z.enum(['true', 'false']).transform((v) => v === 'true'),
    SESSION_IDLE_MINUTES: z.coerce.number().int().positive(),
    SESSION_ABSOLUTE_HOURS: z.coerce.number().int().positive(),
    // Where private files (designs, payment proofs) are stored. Relative paths resolve from the process working dir.
    DATA_DIR: z.string().min(1).default('./data'),
    // Largest accepted upload for public images (width x height). Guards against decompression bombs.
    MEDIA_MAX_PIXELS: z.coerce.number().int().positive().default(80_000_000),
    // Signs draft-preview tokens for the website (Tahap 6). At least 32 random bytes, base64; never the example value.
    PREVIEW_TOKEN_SECRET: z
      .string()
      .refine((v) => v !== PREVIEW_SECRET_EXAMPLE, 'still the example value: generate 32 random bytes')
      .refine((v) => /^[A-Za-z0-9+/_-]+={0,2}$/.test(v) && Buffer.from(v, 'base64').length >= 32, 'must be at least 32 random bytes, base64'),
    // Upper bound of GET /api/public/content; a publish that would exceed it is refused (413).
    CONTENT_MAX_PUBLIC_BYTES: z.coerce.number().int().positive().default(1_500_000),
  })
  .refine((c) => c.NODE_ENV !== 'production' || c.COOKIE_SECURE, {
    path: ['COOKIE_SECURE'],
    message: 'must be true in production',
  });

export type Config = z.infer<typeof schema>;

export const loadConfig = (env: NodeJS.ProcessEnv = process.env): Config => {
  const result = schema.safeParse(env);
  if (result.success) return result.data;
  // Names and rules only; never echo values, they may be secrets.
  const problems = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
  throw new Error(`Invalid environment: ${problems}`);
};

export const totpKey = (config: Config): Buffer => Buffer.from(config.TOTP_ENC_KEY, 'base64');
