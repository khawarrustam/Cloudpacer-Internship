/**
 * =============================================================================
 * CONFIG — Environment settings for the MVC backend
 * =============================================================================
 * `.env` file backend/MVC folder se load hoti hai, chahe command kisi bhi folder
 * se chalayi jaye. Terminal environment variables `.env` ki values ko override
 * karte hain. Required values na hon to server start hi nahi hota (clear error).
 *
 * Kahan Connected Hai:
 * - `server.js` (host, port, CORS), `src/db/sequelize.js` (PostgreSQL URL),
 *   `src/helpers/security.js` (JWT), `src/helpers/oauth.js` (Google/GitHub),
 *   `src/jobs/reminderJob.js` (Resend email reminders).
 * - `sequelize.config.cjs` (sequelize-cli migrations) bhi yehi `.env` file parhta hai.
 * =============================================================================
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';

import dotenv from 'dotenv';

export const MVC_DIRECTORY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

dotenv.config({ path: path.join(MVC_DIRECTORY, '.env'), quiet: true });

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required setting: ${name} (add it to backend/MVC/.env)`);
  }
  return value;
}

function optional(name, fallback = '') {
  return (process.env[name] ?? fallback).trim();
}

function positiveInteger(name, fallback) {
  const value = Number(process.env[name] || fallback);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${name} must be a positive integer.`);
  }
  return value;
}

export const settings = Object.freeze({
  host: optional('MVC_HOST', '127.0.0.1'),
  port: positiveInteger('MVC_PORT', 8001),
  corsOrigins: optional('CORS_ORIGINS', 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),

  // PostgreSQL stores users and todos (through the Sequelize ORM).
  postgresqlUrl: required('MVC_DATABASE_URL'),
  logSql: optional('LOG_SQL') === 'true',

  // Our own login tokens (HS256 JWT).
  authTokenSecret: required('AUTH_TOKEN_SECRET'),
  authTokenExpireMinutes: positiveInteger('AUTH_TOKEN_EXPIRE_MINUTES', 1440),

  // Social login (optional: the button shows a setup message when missing).
  googleClientId: optional('GOOGLE_CLIENT_ID'),
  githubClientId: optional('GITHUB_CLIENT_ID'),
  githubClientSecret: optional('GITHUB_CLIENT_SECRET'),
  githubRedirectUri: optional('GITHUB_REDIRECT_URI'),

  // Email reminders (optional: the reminder job is off without an API key).
  resendApiKey: optional('RESEND_API_KEY'),
  reminderEmailFrom: optional('REMINDER_EMAIL_FROM', 'TodoFlow <onboarding@resend.dev>'),
  reminderScanIntervalSeconds: positiveInteger('REMINDER_SCAN_INTERVAL_SECONDS', 30),
  reminderBatchSize: positiveInteger('REMINDER_BATCH_SIZE', 50),
});

/** A placeholder from .env.example (like "replace-with-...") counts as not configured. */
export function isConfigured(value) {
  return Boolean(value) && !value.startsWith('replace-with-');
}
