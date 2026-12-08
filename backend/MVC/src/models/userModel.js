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
    // SQL ($1..$5 are bound values):
    //   INSERT INTO "users" ("id","email","display_name","password_hash","created_at")
    //   VALUES ($1,$2,$3,$4,$5)
    //   RETURNING "id","email","display_name","password_hash","google_sub","github_sub","created_at";
    // A duplicate email fails here with PostgreSQL error 23505 (unique_violation).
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
  // SQL (uses the UNIQUE index on users.email):
  //   SELECT "id", "email", "display_name", "password_hash", "google_sub", "github_sub", "created_at"
  //   FROM "users" AS "User"
  //   WHERE "User"."email" = 'sara@example.com';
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
  // SQL (column is "google_sub" or "github_sub"; partial unique index on it):
  //   SELECT "id", "email", ... FROM "users" AS "User" WHERE "User"."google_sub" = '<provider id>';
  // and only if nothing was found:
  //   SELECT "id", "email", ... FROM "users" AS "User" WHERE "User"."email" = '<verified email>';
  let user = await User.findOne({ where: { [column]: identity.subject } })
    ?? await User.findOne({ where: { email: identity.email } });

  if (!user) {
    try {
      // SQL: INSERT INTO "users" ("id","email","display_name","google_sub","created_at")
      //      VALUES ($1,$2,$3,$4,$5) RETURNING ...;   (password_hash stays NULL)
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
    // SQL: UPDATE "users" SET "google_sub"=$1 WHERE "id" = $2;   (links the provider)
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
  // SQL (runs on every protected request, by primary key, so it is fast):
  //   SELECT "id", "email", ... FROM "users" AS "User"
  //   WHERE "User"."id" = '<uid from token>' AND "User"."email" = '<email from token>';
  const user = await User.findOne({ where: { id: uid, email } });
  if (!user) {
    throw new AuthError('This account no longer exists. Please sign up again.');
  }
  return { uid: user.id, email: user.email };
}
