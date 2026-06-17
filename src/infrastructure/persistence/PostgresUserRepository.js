import { User } from '../../domain/user/User.js';
import { UserRepository } from '../../domain/user/UserRepository.js';
import { pool } from './Pool.js';

/**
 * Postgres adapter implementing the UserRepository port.
 * This is the ONLY place that knows about SQL for users.
 */
export class PostgresUserRepository extends UserRepository {
  async findByEmail(email) {
    const { rows } = await pool.query(
      'SELECT id, email, password_hash, name FROM users WHERE email = $1',
      [email]
    );
    if (rows.length === 0) return null;
    return this.#toDomain(rows[0]);
  }

  async save(user) {
    await pool.query(
      `INSERT INTO users (id, email, password_hash, name)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO NOTHING`,
      [user.id, user.email, user.passwordHash, user.name]
    );
  }

  #toDomain(row) {
    return new User({
      id: row.id,
      email: row.email,
      passwordHash: row.password_hash,
      name: row.name
    });
  }
}
