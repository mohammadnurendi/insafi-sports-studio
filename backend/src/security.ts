import { hash, verify, type Algorithm } from '@node-rs/argon2';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { generateSecret, generateURI, verifySync } from 'otplib';

// argon2id at the OWASP minimum: m=19 MiB, t=2, p=1. (Algorithm is an ambient const enum; 2 = Argon2id.)
const ARGON2ID = { algorithm: 2 as Algorithm, memoryCost: 19456, timeCost: 2, parallelism: 1 };

export const hashPassword = (password: string): Promise<string> => hash(password, ARGON2ID);

export const verifyPassword = async (passwordHash: string, password: string): Promise<boolean> => {
  try {
    return await verify(passwordHash, password);
  } catch {
    return false; // malformed hash in DB: treat as wrong password, never crash the login route
  }
};

// Verified against for unknown/locked accounts so response time does not reveal which usernames exist.
let dummyHash: Promise<string> | undefined;
export const burnPasswordCheck = async (password: string): Promise<void> => {
  dummyHash ??= hashPassword(randomBytes(16).toString('hex'));
  await verifyPassword(await dummyHash, password);
};

// Breached passwords of 12+ chars (shorter ones already fail the length rule), lowercase, loaded once at start.
// Source and hash: resources/README.md. Brand and local words are added because no public list has them.
const COMMON_PASSWORDS = new Set([
  ...readFileSync(new URL('../resources/common-passwords.txt', import.meta.url), 'utf8').split('\n').filter(Boolean),
  'password123!', 'passwordpassword', 'administrator', 'superadmin123', 'insafisports', 'insafisports1',
  'insafisports123', 'insafi123456', 'insafisport123', 'bismillah123', 'indonesia123', 'indonesiaraya',
]);

/** Returns a user-facing reason the password is rejected, or null if acceptable. */
export const passwordProblem = (password: string, username: string): string | null => {
  if (password.length < 12) return 'Password minimal 12 karakter.';
  if (password.length > 256) return 'Password maksimal 256 karakter.';
  const lower = password.toLowerCase();
  if (COMMON_PASSWORDS.has(lower)) return 'Password terlalu umum.';
  if (lower.includes(username.toLowerCase())) return 'Password tidak boleh memuat username.';
  if (new Set(lower).size < 4) return 'Password terlalu mudah ditebak.';
  return null;
};

export const sha256 = (value: string): string => createHash('sha256').update(value).digest('hex');

/** 256-bit random token for the session cookie; only its SHA-256 is stored. */
export const newSessionToken = (): string => randomBytes(32).toString('base64url');
export const SESSION_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export const newTotpSecret = (): string => generateSecret();

export const totpUri = (secret: string, username: string): string =>
  generateURI({ issuer: 'Insafi Sports Admin', label: username, secret });

/** Returns the matched TOTP time step, or null. Steps <= lastStep are rejected so a code works once. */
export const checkTotp = (secret: string, token: string, lastStep: number | null): number | null => {
  if (!/^\d{6}$/.test(token)) return null;
  const result = verifySync({
    secret,
    token,
    epochTolerance: 30, // accept the previous/next 30 s window for clock drift
    ...(lastStep === null ? {} : { afterTimeStep: lastStep }),
  });
  return result.valid && 'timeStep' in result ? result.timeStep : null;
};

// TOTP secrets must be readable to compute codes, so they are encrypted, not hashed.
export const encryptSecret = (key: Buffer, plain: string): Buffer => {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const body = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]);
};

export const decryptSecret = (key: Buffer, blob: Buffer): string => {
  const decipher = createDecipheriv('aes-256-gcm', key, blob.subarray(0, 12));
  decipher.setAuthTag(blob.subarray(12, 28));
  return Buffer.concat([decipher.update(blob.subarray(28)), decipher.final()]).toString('utf8');
};

/** Ten one-time codes, 80 bits each, shown as xxxxx-xxxxx-xxxxx-xxxxx. High entropy, so SHA-256 storage is enough. */
export const newRecoveryCodes = (): string[] =>
  Array.from({ length: 10 }, () => randomBytes(10).toString('hex').match(/.{5}/g)!.join('-'));

export const hashRecoveryCode = (code: string): string => sha256(code.toLowerCase().replace(/[^0-9a-f]/g, ''));
