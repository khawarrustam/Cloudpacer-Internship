/**
 * =============================================================================
 * HELPERS — Password hashing and JWT login tokens
 * =============================================================================
 * Password: PBKDF2-SHA256, 120,000 iterations, random 16-byte salt, stored as
 * "salt:hash" (same format as the DDD backend). The ASYNC crypto.pbkdf2 is used
 * so hashing runs on libuv's thread pool and does not block other requests.
 *
 * Token: standard HS256 JWT with `sub` (user id), `email`, `iat`, `exp`.
 * =============================================================================
 */

import { pbkdf2, randomBytes, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

import jwt from 'jsonwebtoken';

import { settings } from '../config.js';

const pbkdf2Async = promisify(pbkdf2);
const ITERATIONS = 120_000;
const KEY_LENGTH = 32;

/** Thrown for any token problem; the auth middleware turns it into HTTP 401. */
export class InvalidTokenError extends Error {}

async function derive(password, salt) {
  const key = await pbkdf2Async(String(password), salt, ITERATIONS, KEY_LENGTH, 'sha256');
  return key.toString('hex');
}

/** Random salt + hash. The plain password is never stored. */
export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${await derive(password, salt)}`;
}

/** Constant-time comparison so attackers cannot learn the hash from response timing. */
export async function passwordMatches(password, savedHash) {
  if (typeof savedHash !== 'string' || !savedHash.includes(':')) {
    return false; // Google/GitHub-only accounts have no password.
  }
  const [salt, expected] = savedHash.split(':');
  const actual = await derive(password, salt);
  const a = Buffer.from(actual, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

export function createToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, settings.authTokenSecret, {
    algorithm: 'HS256',
    expiresIn: settings.authTokenExpireMinutes * 60,
  });
}

/** Verifies signature and expiry; returns { uid, email }. */
export function readToken(token) {
  try {
    const payload = jwt.verify(token, settings.authTokenSecret, { algorithms: ['HS256'] });
    if (typeof payload.sub !== 'string' || typeof payload.email !== 'string') {
      throw new InvalidTokenError('Invalid session. Please log in again.');
    }
    return { uid: payload.sub, email: payload.email };
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new InvalidTokenError('Session expired. Please log in again.');
    }
    throw new InvalidTokenError('Invalid session. Please log in again.');
  }
}
