import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createPool } from './db.ts';

const config = loadConfig();
const pool = createPool(config, 'app');
const app = await buildApp(config, pool);

const shutdown = async () => {
  await app.close();
  await pool.end();
};
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

// Loopback only: nginx is the single thing facing the internet.
await app.listen({ host: '127.0.0.1', port: config.PORT });
