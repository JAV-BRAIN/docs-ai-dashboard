import pkg from 'pg';
import { config } from '../config/env.js';

const { Pool } = pkg;

/**
 * Single shared connection pool for the whole process.
 */
export const pool = new Pool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database
});
