/**
 * Shared password hashing, Google ID-token checks, and standard JWTs.
 *
 * The hash and token formats match the earlier Python backend exactly
 * (PBKDF2-SHA256, 120,000 iterations, "salt:hash" hex; HS256 JWT), so
 * existing accounts and sessions keep working after the move to Node.js.
 */

import { pbkdf2Sync, randomBytes, timingSafeEqual } from 'node:crypto';

import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';

import { GoogleIdentity, ValidationException } from '../domain/auth.js';

const PASSWORD_ITERATIONS = 120_000;
const KEY_LENGTH = 32;
const JWT_ALGORITHM = 'HS256';
const REQUIRED_CLAIMS = ['sub', 'email', 'database', 'iat', 'exp'];

/**
 * What: Handle passwords, Google identity, and our database-bound JWTs.
 * When: A concrete AuthRepository signs up, logs in, or verifies a user.
 */
export class AuthSecurity {
  constructor({ secret, database, tokenExpireMinutes, googleClientId }) {
    // JWT active database name se bind hoti hai; isi liye MongoDB token
    // PostgreSQL/Firestore process mein accept nahi hoti.
    this.secret = secret;
    this.database = database;
    this.tokenExpireMinutes = tokenExpireMinutes;
    this.googleClientId = googleClientId.trim();
    this.googleClient = new OAuth2Client();
  }

  /** Create a random-salt password hash; never store plain passwords. */
  hashPassword(password) {
    // Har signup ka random salt same passwords ke hashes bhi different banata hai.
    const salt = randomBytes(16).toString('hex');
    return `${salt}:${this.#derivePasswordHash(password, salt)}`;
  }

  /** Compare a login password with its stored hash safely. */
  passwordMatches(password, savedHash) {
    // Google/GitHub-only accounts intentionally have no password hash.
    if (typeof savedHash !== 'string' || !savedHash.includes(':')) {
      return false;
    }
    const separator = savedHash.indexOf(':');
    const salt = savedHash.slice(0, separator);
    const expected = Buffer.from(savedHash.slice(separator + 1), 'utf8');
    const actual = Buffer.from(this.#derivePasswordHash(password, salt), 'utf8');
    // timingSafeEqual normal === ke timing differences ko avoid karta hai.
    return expected.length === actual.length && timingSafeEqual(actual, expected);
  }

  /** Verify one Google ID token and return its trusted basic profile. */
  async verifyGoogleCredential(credential) {
    if (!this.googleClientId || this.googleClientId.startsWith('replace-with-')) {
      throw new ValidationException('Google login is not configured. Add GOOGLE_CLIENT_ID.');
    }

    let claims;
    try {
      // google-auth-library checks Google's signature, audience, issuer and expiry.
      const ticket = await this.googleClient.verifyIdToken({
        idToken: credential,
        audience: this.googleClientId,
      });
      claims = ticket.getPayload() ?? {};
    } catch (error) {
      const isNetworkError = error?.code === 'ENOTFOUND' || error?.code === 'ECONNREFUSED'
        || error?.name === 'FetchError' || error?.name === 'GaxiosError';
      throw new ValidationException(
        isNetworkError
          ? 'Google login is temporarily unavailable.'
          : 'Invalid Google login. Please try again.',
      );
    }

    // `sub` Google account ki stable identity hai; email display/contact value hai.
    const { sub: subject, email } = claims;
    if (
      typeof subject !== 'string' || !subject
      || typeof email !== 'string' || !email
      || claims.email_verified !== true
    ) {
      throw new ValidationException('Google account email is not verified.');
    }

    return GoogleIdentity.create({
      subject,
      email,
      displayName: String(claims.name ?? ''),
      hasGoogleHostedDomain: Boolean(claims.hd),
    });
  }

  /** Create a standard JWT containing user, database, and expiry claims. */
  createToken(uid, email) {
    return jwt.sign(
      // `sub` standard JWT subject claim hai aur current user UID rakhti hai.
      { sub: uid, email, database: this.database },
      this.secret,
      { algorithm: JWT_ALGORITHM, expiresIn: this.tokenExpireMinutes * 60 },
    );
  }

  /** Verify the JWT and return its selected-database user identity. */
  readToken(token) {
    let payload;
    try {
      payload = jwt.verify(token, this.secret, { algorithms: [JWT_ALGORITHM] });
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new ValidationException('Session expired. Please log in again.');
      }
      throw new ValidationException('Invalid session. Please log in again.');
    }

    if (typeof payload !== 'object' || REQUIRED_CLAIMS.some((claim) => !(claim in payload))) {
      throw new ValidationException('Invalid session. Please log in again.');
    }

    // Signature valid hona enough nahi; token current database ka bhi hona chahiye.
    if (payload.database !== this.database) {
      throw new ValidationException(`Please log in or sign up in the ${this.database} database.`);
    }

    if (typeof payload.sub !== 'string' || typeof payload.email !== 'string') {
      throw new ValidationException('Invalid session. Please log in again.');
    }
    return { uid: payload.sub, email: payload.email };
  }

  #derivePasswordHash(password, salt) {
    return pbkdf2Sync(
      Buffer.from(String(password), 'utf8'),
      Buffer.from(salt, 'utf8'),
      PASSWORD_ITERATIONS,
      KEY_LENGTH,
      'sha256',
    ).toString('hex');
  }
}
