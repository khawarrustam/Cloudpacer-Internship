/**
 * =============================================================================
 * MODEL LAYER — User rules: signup, login, Google/GitHub, token check (MVC)
 * =============================================================================
 * Yeh file `User` Sequelize model ke upar account ke rules lagati hai:
 * - Email hamesha trim + lowercase (aik email = aik account).
 * - Password kam az kam 6 characters, sirf hash save hota hai.
 * - Google sirf tab purane password account se link hota hai jab email Gmail ya
 *   Google Workspace ki ho (account takeover se bachao).
 *
 * Kahan Connected Hai:
 * - `src/controllers/authController.js` (signup, login, google, github).
 * - `src/middleware/requireAuth.js` (findUserForToken).
 * =============================================================================
 */

import { randomUUID } from 'node:crypto';

import { UniqueConstraintError } from 'sequelize';

import { AuthError, exchangeGitHubCode, verifyGoogleCredential } from '../helpers/oauth.js';
import { createToken, hashPassword, passwordMatches, readToken } from '../helpers/security.js';
import { User } from './User.js';

export { AuthError };

/** Signup problem the user can fix (controller → 400). */
export class SignupError extends Error {}

function cleanEmail(email) {
  return String(email ?? '').trim().toLowerCase();
}

function session(user) {
  return { uid: user.id, email: user.email, token: createToken(user) };
}

export async function signup({ email, password, displayName }) {
  if (typeof password !== 'string' || password.length < 6) {
    throw new SignupError('Password must have at least 6 characters.');
  }
  try {
    // ── Sequelize ────────────────────────────────────────────────────────────
    //   User.create({ id, email, display_name, password_hash })
    // ── Actual SQL sent to PostgreSQL ────────────────────────────────────────
    //   INSERT INTO "users" ("id","email","display_name","password_hash","created_at")
    //   VALUES ($1,$2,$3,$4,$5)
    //   RETURNING "id","email","display_name","password_hash","google_sub","github_sub","created_at";
    //   -- $1 = 'a1b2c3d4-...', $2 = 'sara@example.com', $3 = 'Sara', $4 = '<salt:hash>', $5 = now
    // ── Same thing in simple SQL ─────────────────────────────────────────────
    //   INSERT INTO users (id, email, display_name, password_hash, created_at)
    //   VALUES ('a1b2c3d4-...', 'sara@example.com', 'Sara', '<salt:hash>', now())
    //   RETURNING *;
    // A duplicate email fails here with PostgreSQL error 23505 (unique_violation),
    // which Sequelize throws as UniqueConstraintError.
    const user = await User.create({
      id: randomUUID(),
      email: cleanEmail(email),
      display_name: String(displayName ?? '').trim() || 'User',
      password_hash: await hashPassword(password),
    });
    return session(user);
  } catch (error) {
    // The UNIQUE constraint on users.email is the real duplicate guard (no race).
    if (error instanceof UniqueConstraintError) {
      throw new SignupError('This email is already registered.');
    }
    throw error;
  }
}

export async function login({ email, password }) {
  // ── Sequelize ──────────────────────────────────────────────────────────────
  //   User.findOne({ where: { email: 'sara@example.com' } })
  // ── Actual SQL sent to PostgreSQL ──────────────────────────────────────────
  //   SELECT "id", "email", "display_name", "password_hash", "google_sub", "github_sub", "created_at"
  //   FROM "users" AS "User"
  //   WHERE "User"."email" = 'sara@example.com';
  // ── Same thing in simple SQL ───────────────────────────────────────────────
  //   SELECT * FROM users WHERE email = 'sara@example.com';
  //   -- No LIMIT 1 here: email is declared unique, so Sequelize knows at most one row matches.
  //   -- The UNIQUE index on users.email makes this lookup fast.
  const user = await User.findOne({ where: { email: cleanEmail(email) } });
  // Same message for "no user" and "wrong password", so emails cannot be probed.
  if (!user || !(await passwordMatches(password, user.password_hash))) {
    throw new AuthError('Invalid email or password.');
  }
  return session(user);
}

/**
 * Shared Google/GitHub flow: find by provider id, else by email; create a user,
 * or link the provider to the existing account when `canLink` allows it.
 */
async function loginWithProvider(identity, column, providerName, canLink) {
  // ── Sequelize ──────────────────────────────────────────────────────────────
  //   User.findOne({ where: { google_sub: '1234567890' } })     (or github_sub)
  //   ?? User.findOne({ where: { email: 'ali@gmail.com' } })   (only if the first finds nothing)
  // ── Actual SQL sent to PostgreSQL ──────────────────────────────────────────
  //   SELECT "id", "email", "display_name", "password_hash", "google_sub", "github_sub", "created_at"
  //   FROM "users" AS "User"
  //   WHERE "User"."google_sub" = '1234567890'
  //   LIMIT 1;
  //   -- then, only if no row:
  //   SELECT "id", "email", "display_name", "password_hash", "google_sub", "github_sub", "created_at"
  //   FROM "users" AS "User"
  //   WHERE "User"."email" = 'ali@gmail.com';
  // ── Same thing in simple SQL ───────────────────────────────────────────────
  //   SELECT * FROM users WHERE google_sub = '1234567890' LIMIT 1;
  //   SELECT * FROM users WHERE email = 'ali@gmail.com';
  //   -- LIMIT 1 appears for google_sub because the model does not mark it unique
  //   -- (the database has a partial unique index, but Sequelize does not know that).
  let user = await User.findOne({ where: { [column]: identity.subject } })
    ?? await User.findOne({ where: { email: identity.email } });

  if (!user) {
    try {
      // ── Sequelize ──────────────────────────────────────────────────────────
      //   User.create({ id, email, display_name, google_sub })     (or github_sub)
      // ── Actual SQL sent to PostgreSQL ──────────────────────────────────────
      //   INSERT INTO "users" ("id","email","display_name","google_sub","created_at")
      //   VALUES ($1,$2,$3,$4,$5)
      //   RETURNING "id","email","display_name","password_hash","google_sub","github_sub","created_at";
      //   -- $1 = 'b2c3d4e5-...', $2 = 'ali@gmail.com', $3 = 'Ali', $4 = '1234567890', $5 = now
      // ── Same thing in simple SQL ───────────────────────────────────────────
      //   INSERT INTO users (id, email, display_name, google_sub, created_at)
      //   VALUES ('b2c3d4e5-...', 'ali@gmail.com', 'Ali', '1234567890', now())
      //   RETURNING *;
      //   -- password_hash is not in the column list, so it stays NULL (social-only account).
      user = await User.create({
        id: randomUUID(),
        email: identity.email,
        display_name: identity.displayName,
        [column]: identity.subject,
      });
    } catch (error) {
      if (error instanceof UniqueConstraintError) {
        throw new AuthError(`This ${providerName} account already exists. Please try again.`);
      }
      throw error;
    }
    return session(user);
  }

  if (user[column] && user[column] !== identity.subject) {
    throw new AuthError(`This email belongs to another ${providerName} account.`);
  }
  if (!user[column]) {
    if (!canLink) {
      throw new AuthError('Use your password for this non-Google-managed email account.');
    }
    // ── Sequelize ────────────────────────────────────────────────────────────
    //   user.update({ google_sub: '1234567890' })     (or github_sub)
    // ── Actual SQL sent to PostgreSQL ────────────────────────────────────────
    //   UPDATE "users" SET "google_sub"=$1 WHERE "id" = $2
    //   -- $1 = '1234567890', $2 = 'a1b2c3d4-0000-4000-8000-000000000001'
    // ── Same thing in simple SQL ─────────────────────────────────────────────
    //   UPDATE users SET google_sub = '1234567890' WHERE id = 'a1b2c3d4-...';
    //   -- Links the provider to the existing account. Only the changed column is sent.
    await user.update({ [column]: identity.subject });
  }
  return session(user);
}

export async function loginWithGoogle(credential) {
  const identity = await verifyGoogleCredential(credential);
  // Google is the authority for Gmail and Workspace emails only.
  const canLink = identity.email.endsWith('@gmail.com') || identity.hasGoogleHostedDomain;
  return loginWithProvider(identity, 'google_sub', 'Google', canLink);
}

export async function loginWithGitHub(code) {
  const identity = await exchangeGitHubCode(code);
  // exchangeGitHubCode only returns a verified email, so linking is safe.
  return loginWithProvider(identity, 'github_sub', 'GitHub', true);
}

/** Token → live user. A deleted user's still-valid token is rejected. */
export async function findUserForToken(token) {
  const { uid, email } = readToken(token);
  // ── Sequelize ──────────────────────────────────────────────────────────────
  //   User.findOne({ where: { id: uid, email } })
  // ── Actual SQL sent to PostgreSQL ──────────────────────────────────────────
  //   SELECT "id", "email", "display_name", "password_hash", "google_sub", "github_sub", "created_at"
  //   FROM "users" AS "User"
  //   WHERE "User"."id" = 'a1b2c3d4-0000-4000-8000-000000000001'
  //     AND "User"."email" = 'sara@example.com';
  // ── Same thing in simple SQL ───────────────────────────────────────────────
  //   SELECT * FROM users WHERE id = 'a1b2c3d4-...' AND email = 'sara@example.com';
  //   -- Runs on EVERY protected request (uid and email come from the JWT).
  //   -- Fast: it uses the primary key.
  const user = await User.findOne({ where: { id: uid, email } });
  if (!user) {
    throw new AuthError('This account no longer exists. Please sign up again.');
  }
  return { uid: user.id, email: user.email };
}
