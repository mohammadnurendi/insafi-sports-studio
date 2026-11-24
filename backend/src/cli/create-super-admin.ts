import { randomBytes } from 'node:crypto';
import type { RowDataPacket } from 'mysql2/promise';
import { writeAudit } from '../audit.ts';
import { loadConfig, totpKey } from '../config.ts';
import { createPool } from '../db.ts';
import { newRecoveryCodes, newTotpSecret, totpUri } from '../security.ts';
import { createUser, USERNAME_PATTERN } from '../users.ts';

const [username, ...nameParts] = process.argv.slice(2);
if (!username || !USERNAME_PATTERN.test(username)) {
  console.error('Usage: npm run create-super-admin -- <username> [display name]');
  console.error('Username: 3-64 chars, lowercase a-z 0-9 . _ -');
  process.exit(1);
}

const config = loadConfig();
const pool = createPool(config, 'app');
try {
  const [rows] = await pool.query<RowDataPacket[]>("SELECT COUNT(*) AS n FROM users WHERE role = 'super_admin'");
  if (Number(rows[0]?.n) > 0) {
    throw new Error('A super admin already exists. This command only creates the first one.');
  }

  // Generated, not typed: avoids weak choices and passwords left in shell history.
  const password = randomBytes(18).toString('base64url');
  const totpSecret = newTotpSecret();
  const recoveryCodes = newRecoveryCodes();
  const id = await createUser(pool, totpKey(config), {
    username,
    displayName: nameParts.join(' ') || username,
    role: 'super_admin',
    password,
    totpSecret,
    recoveryCodes,
  });
  await writeAudit(pool, { actorUserId: null, action: 'user_created', entity: 'user', entityId: id, ip: null, details: { via: 'cli', role: 'super_admin' } });

  console.log(`
Super admin "${username}" created. This is shown ONCE; store it in a password manager now.

Password:        ${password}

2FA: add to an authenticator app (Google Authenticator, Aegis, 1Password, ...)
  Secret (manual): ${totpSecret}
  otpauth URI:     ${totpUri(totpSecret, username)}

Recovery codes (each works once, if the authenticator is lost):
${recoveryCodes.map((c) => `  ${c}`).join('\n')}
`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
