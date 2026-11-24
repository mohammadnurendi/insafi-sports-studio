// Server-only: gives a super admin who lost the authenticator a new TOTP secret and recovery codes.
// The old secret and codes stop working and every session of the account ends. The password is not changed.
import { writeAudit } from '../audit.ts';
import { loadConfig, totpKey } from '../config.ts';
import { createPool } from '../db.ts';
import { newRecoveryCodes, newTotpSecret, totpUri } from '../security.ts';
import { resetSuperAdmin2fa, USERNAME_PATTERN } from '../users.ts';

const [username] = process.argv.slice(2);
if (!username || !USERNAME_PATTERN.test(username)) {
  console.error('Usage: npm run reset-super-admin-2fa -- <username>');
  process.exit(1);
}

const config = loadConfig();
const pool = createPool(config, 'app');
try {
  const secret = newTotpSecret();
  const codes = newRecoveryCodes();
  const id = await resetSuperAdmin2fa(pool, totpKey(config), username, secret, codes);
  await writeAudit(pool, { actorUserId: null, action: 'totp_reset', entity: 'user', entityId: id, ip: null, details: { via: 'cli' } });
  console.log(`
2FA for super admin "${username}" was replaced. This is shown ONCE; store it in a password manager now.
All sessions of this account were ended; the password is unchanged.

2FA: add to an authenticator app
  Secret (manual): ${secret}
  otpauth URI:     ${totpUri(secret, username)}

Recovery codes (each works once):
${codes.map((c) => `  ${c}`).join('\n')}
`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
