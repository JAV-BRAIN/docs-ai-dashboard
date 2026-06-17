import { pool } from './Pool.js';

/**
 * Idempotent schema bootstrap. Runs on startup so a fresh Docker volume
 * is usable without a manual migration step. For Part 1 we only need users.
 *
 * When document/Q&A features arrive, add their tables here (or move to a
 * real migration tool like node-pg-migrate).
 */
export async function ensureSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email         TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name          TEXT NOT NULL,
      created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}
