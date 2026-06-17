/**
 * User entity — the core of the domain.
 *
 * It knows NOTHING about Express, Postgres, JWT or bcrypt.
 * It only holds identity and the invariants that must always be true
 * for a user to exist in this system.
 */
export class User {
  /**
   * @param {object} props
   * @param {string} props.id
   * @param {string} props.email
   * @param {string} props.passwordHash - already-hashed password (never plain text)
   * @param {string} [props.name]
   */
  constructor({ id, email, passwordHash, name }) {
    if (!id) throw new Error('User requires an id');
    if (!email) throw new Error('User requires an email');
    if (!passwordHash) throw new Error('User requires a passwordHash');

    this.id = id;
    this.email = email;
    this.passwordHash = passwordHash;
    this.name = name ?? email;
  }

  /**
   * Public, safe representation — never leaks the password hash.
   */
  toPublic() {
    return { id: this.id, email: this.email, name: this.name };
  }
}
