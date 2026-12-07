/**
 * PostgreSQL implementation of the AuthRepository port.
 */

import { randomUUID } from 'node:crypto';

import {
  AuthRepository,
  DisplayName,
  EmailAddress,
  GitHubAccountPolicy,
  GoogleAccountPolicy,
  PasswordPolicy,
  userData,
  ValidationException,
} from '../../domain/auth.js';
import { logError, logStep } from '../../logging.js';

const UNIQUE_VIOLATION = '23505';

/**
 * What: Store and authenticate users inside PostgreSQL.
 * How: Unique email column, hashed passwords, and database-bound JWTs.
 * Values are always bound with $1, $2 placeholders — never concatenated.
 */
export class PostgreSQLAuthRepository extends AuthRepository {
  constructor({ pool, security, githubOAuth }) {
    super();
    this.pool = pool;
    this.security = security;
    this.githubOAuth = githubOAuth;
  }

  async signup(email, password, name) {
    const cleanEmail = new EmailAddress(email).value;
    PasswordPolicy.validateForSignup(password);
    const cleanName = new DisplayName(name).value;
    const uid = randomUUID();
    try {
      await this.pool.query(
        'INSERT INTO users (id, email, display_name, password_hash) VALUES ($1, $2, $3, $4)',
        [uid, cleanEmail, cleanName, this.security.hashPassword(password)],
      );
    } catch (error) {
      if (error?.code === UNIQUE_VIOLATION) {
        throw new ValidationException('This email is already registered in PostgreSQL.');
      }
      logError('Infrastructure', `PostgreSQL signup failed: ${error.message}`);
      throw new ValidationException('PostgreSQL signup failed.');
    }

    const token = this.security.createToken(uid, cleanEmail);
    logStep('Infrastructure', 'PostgreSQL user account created.', 'PostgreSQL user account ban gaya.');
    return userData(uid, cleanEmail, token);
  }

  async login(email, password) {
    const cleanEmail = new EmailAddress(email).value;
    const { rows } = await this.pool.query(
      'SELECT id, email, password_hash FROM users WHERE email = $1',
      [cleanEmail],
    );
    const user = rows[0];
    if (!user || !this.security.passwordMatches(password, user.password_hash)) {
      throw new ValidationException('Invalid PostgreSQL email or password.');
    }

    logStep(
      'Infrastructure',
      'PostgreSQL authentication succeeded.',
      'PostgreSQL authentication kamyab ho gayi.',
    );
    return userData(user.id, user.email, this.security.createToken(user.id, user.email));
  }

  async loginWithGoogle(credential) {
    const profile = await this.security.verifyGoogleCredential(credential);
    const user = await this.#findOrCreateProviderUser({
      column: 'google_sub',
      profile,
      shouldLink: (saved) => GoogleAccountPolicy.shouldLink(saved, profile),
      providerName: 'Google',
    });
    logStep(
      'Infrastructure',
      'PostgreSQL Google authentication succeeded.',
      'PostgreSQL Google authentication kamyab ho gayi.',
    );
    return userData(user.id, user.email, this.security.createToken(user.id, user.email));
  }

  async loginWithGitHub(code) {
    const profile = await this.githubOAuth.verifyCode(code);
    const user = await this.#findOrCreateProviderUser({
      column: 'github_sub',
      profile,
      shouldLink: (saved) => GitHubAccountPolicy.shouldLink(saved, profile),
      providerName: 'GitHub',
    });
    logStep(
      'Infrastructure',
      'PostgreSQL GitHub authentication succeeded.',
      'PostgreSQL GitHub authentication kamyab ho gayi.',
    );
    return userData(user.id, user.email, this.security.createToken(user.id, user.email));
  }

  async authenticate(token) {
    const { uid, email } = this.security.readToken(token);
    // Valid signature ke baad current users table mein live account bhi required hai.
    const { rows } = await this.pool.query(
      'SELECT id FROM users WHERE id = $1 AND email = $2',
      [uid, email],
    );
    if (rows.length === 0) {
      throw new ValidationException('PostgreSQL user no longer exists.');
    }
    return userData(uid, email, token);
  }

  /**
   * Shared Google/GitHub flow: find by stable provider subject, then by email;
   * create a new user, or link the provider when the domain policy allows it.
   * `column` is one of two fixed names, never user input.
   */
  async #findOrCreateProviderUser({ column, profile, shouldLink, providerName }) {
    const client = await this.pool.connect();
    try {
      let { rows } = await client.query(
        `SELECT id, email, ${column} FROM users WHERE ${column} = $1`,
        [profile.subject],
      );
      if (rows.length === 0) {
        ({ rows } = await client.query(
          `SELECT id, email, ${column} FROM users WHERE email = $1`,
          [profile.email.value],
        ));
      }

      if (rows.length === 0) {
        const uid = randomUUID();
        await client.query(
          `INSERT INTO users (id, email, display_name, password_hash, ${column})
           VALUES ($1, $2, $3, NULL, $4)`,
          [uid, profile.email.value, profile.displayName.value, profile.subject],
        );
        return { id: uid, email: profile.email.value };
      }

      const user = rows[0];
      if (shouldLink(user[column])) {
        await client.query(`UPDATE users SET ${column} = $1 WHERE id = $2`, [profile.subject, user.id]);
      }
      return user;
    } catch (error) {
      if (error instanceof ValidationException) throw error;
      if (error?.code === UNIQUE_VIOLATION) {
        throw new ValidationException(`This ${providerName} account already exists in PostgreSQL.`);
      }
      logError('Infrastructure', `PostgreSQL ${providerName} login failed: ${error.message}`);
      throw new ValidationException(`PostgreSQL ${providerName} login failed.`);
    } finally {
      client.release();
    }
  }
}
