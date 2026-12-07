/**
 * Typed application settings loaded from environment variables and `.env`.
 *
 * `.env` aur Firebase key ko current terminal folder ke bajaye backend folder
 * se resolve karte hain. Is se command kisi bhi folder se run ho sakti hai.
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';

import dotenv from 'dotenv';

export const BASE_DIRECTORY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const SUPPORTED_DATABASES = new Set(['firestore', 'mongodb', 'postgresql']);

/** Read one required environment variable. */
function required(env, name) {
  const value = env[name];
  if (value === undefined || value === '') {
    throw new Error(`Missing required setting: ${name}`);
  }
  return value;
}

function integer(env, name, { positive = false } = {}) {
  const raw = required(env, name);
  const value = Number(raw);
  if (!Number.isInteger(value) || (positive && value <= 0)) {
    throw new Error(`${name} must be a${positive ? ' positive' : 'n'} integer.`);
  }
  return value;
}

/** Return one supported, normalized database name (`firebase` → `firestore`). */
function selectDatabase(raw) {
  let database = raw.trim().toLowerCase();
  if (database === 'firebase') {
    database = 'firestore';
  }
  if (!SUPPORTED_DATABASES.has(database)) {
    throw new Error('DATABASE must be firestore, mongodb, or postgresql.');
  }
  return database;
}

/**
 * What: Build the validated settings object.
 * When: Startup, once.
 * How: dotenv reads `.env`; terminal variables win over `.env` values.
 */
export function loadSettings(env = process.env) {
  const firebaseCredentialsPath = required(env, 'FIREBASE_CREDENTIALS_PATH');

  return Object.freeze({
    appName: required(env, 'APP_NAME'),
    appArchitecture: required(env, 'APP_ARCHITECTURE'),
    backendHost: required(env, 'BACKEND_HOST'),
    backendPort: integer(env, 'BACKEND_PORT'),
    allowedOrigins: required(env, 'CORS_ORIGINS')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
    logLevel: required(env, 'LOG_LEVEL').toUpperCase(),

    // Yeh one switch users aur todos dono ke repository adapters select karta hai.
    selectedDatabase: selectDatabase(required(env, 'DATABASE')),
    authTokenSecret: required(env, 'AUTH_TOKEN_SECRET'),
    authTokenExpireMinutes: integer(env, 'AUTH_TOKEN_EXPIRE_MINUTES', { positive: true }),
    googleClientId: required(env, 'GOOGLE_CLIENT_ID'),
    githubClientId: required(env, 'GITHUB_CLIENT_ID'),
    githubClientSecret: required(env, 'GITHUB_CLIENT_SECRET'),
    githubRedirectUri: required(env, 'GITHUB_REDIRECT_URI'),

    resendApiKey: required(env, 'RESEND_API_KEY'),
    reminderEmailFrom: required(env, 'REMINDER_EMAIL_FROM'),
    reminderScanIntervalSeconds: integer(env, 'REMINDER_SCAN_INTERVAL_SECONDS', { positive: true }),
    reminderBatchSize: integer(env, 'REMINDER_BATCH_SIZE', { positive: true }),

    mongodbUri: required(env, 'MONGODB_URI'),
    mongodbDatabase: required(env, 'MONGODB_DATABASE'),
    mongodbTodoCollection: required(env, 'MONGODB_TODO_COLLECTION'),
    mongodbUserCollection: required(env, 'MONGODB_USER_COLLECTION'),

    postgresqlUrl: required(env, 'POSTGRESQL_URL'),

    firebaseCredentialFile: path.isAbsolute(firebaseCredentialsPath)
      ? firebaseCredentialsPath
      : path.join(BASE_DIRECTORY, firebaseCredentialsPath),
    firestoreApiUrl: required(env, 'FIRESTORE_API_URL'),
    firestoreDatabaseId: required(env, 'FIRESTORE_DATABASE_ID'),
    firestoreUserCollection: required(env, 'FIRESTORE_USER_COLLECTION'),
    firestoreAuthCollection: required(env, 'FIRESTORE_AUTH_COLLECTION'),
    firestoreTodoCollection: required(env, 'FIRESTORE_TODO_COLLECTION'),
    firestorePageSize: integer(env, 'FIRESTORE_PAGE_SIZE', { positive: true }),
  });
}

let cachedSettings = null;

/** Cached settings so `.env` is read only once per process. */
export function getSettings() {
  if (cachedSettings === null) {
    dotenv.config({ path: path.join(BASE_DIRECTORY, '.env'), quiet: true });
    cachedSettings = loadSettings();
  }
  return cachedSettings;
}
