import mysql, { type Pool } from 'mysql2/promise';
import type { Config } from './config.ts';

export type { Pool };

// All timestamps are written and compared with UTC_TIMESTAMP(3); 'Z' makes mysql2 read them back as UTC.
export const createPool = (config: Config, as: 'app' | 'migrator'): Pool =>
  mysql.createPool({
    host: config.DB_HOST,
    port: config.DB_PORT,
    database: config.DB_NAME,
    user: as === 'app' ? config.DB_APP_USER : config.DB_MIGRATOR_USER,
    password: as === 'app' ? config.DB_APP_PASSWORD : config.DB_MIGRATOR_PASSWORD,
    timezone: 'Z',
    // SUM() over BIGINT is DECIMAL; return it as a number (rupiah amounts are far below 2^53) instead of a string.
    decimalNumbers: true,
    connectionLimit: 10,
    // Only migration files need several statements per query; the app never does.
    multipleStatements: as === 'migrator',
  });
