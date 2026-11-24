// Server-only: clears the login lock of an account (e.g. a super admin locked out by someone guessing passwords).
import { writeAudit } from '../audit.ts';
import { loadConfig } from '../config.ts';
import { createPool } from '../db.ts';
import { unlockUser, USERNAME_PATTERN } from '../users.ts';

const [username] = process.argv.slice(2);
if (!username || !USERNAME_PATTERN.test(username)) {
  console.error('Usage: npm run unlock-user -- <username>');
  process.exit(1);
}

const pool = createPool(loadConfig(), 'app');
try {
  const id = await unlockUser(pool, username);
  await writeAudit(pool, { actorUserId: null, action: 'user_unlocked', entity: 'user', entityId: id, ip: null, details: { via: 'cli' } });
  console.log(`"${username}" is unlocked. The failed-attempt counter is back to 0.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
