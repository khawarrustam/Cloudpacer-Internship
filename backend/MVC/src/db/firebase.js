/**
 * =============================================================================
 * DATABASE LAYER — Firebase Firestore Connection (MVC Pattern)
 * =============================================================================
 * Yeh file Firebase Firestore ke sath connection banane aur manage karne ke
 * liye hai. MVC architecture mein controller direct is DB layer se database
 * ka instance leta hai.
 *
 * Kahan Connected Hai:
 * - `connectDb()` aur `disconnectDb()`: `server.js` startup/shutdown par.
 * - `getDb()`: `src/controllers/todoController.js` mein collection access ke liye.
 * =============================================================================
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// 'firebase-admin': Google Firebase ka official Node.js Admin SDK.
import { cert, getApps, initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// Global variable jo database client ka reference save rakhega.
let db = null;

const MVC_DIRECTORY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/**
 * Find Firebase credentials without requiring a PowerShell variable.
 *
 * Search order:
 * 1. Optional FIREBASE_CREDENTIALS_PATH override.
 * 2. A serviceAccountKey.json file inside backend/MVC.
 * 3. The existing serviceAccountKey.json file inside backend/DDD.
 */
export function findCredentialsPath() {
  const configuredPath = process.env.FIREBASE_CREDENTIALS_PATH;
  if (configuredPath) {
    return path.resolve(configuredPath);
  }

  const candidates = [
    path.join(MVC_DIRECTORY, 'serviceAccountKey.json'),
    path.join(MVC_DIRECTORY, '..', 'DDD', 'serviceAccountKey.json'),
  ];
  return candidates.find((candidate) => fs.existsSync(candidate)) ?? null;
}

/**
 * Jab bhi kisi controller ko Firestore ke sath read/write karna ho, yeh
 * active client deta hai. Connect se pehle call ho to error deta hai.
 */
export function getDb() {
  if (db === null) {
    throw new Error('Database not connected. Call connectDb() first.');
  }
  return db;
}

/**
 * Application startup par Firebase Firestore ke sath authenticated connection.
 * 1. MVC aur DDD folders mein serviceAccountKey.json automatically check karta hai.
 * 2. File mile to certificate se initialize, warna default Google credentials.
 * 3. Firestore client ko global `db` mein store karta hai.
 */
export async function connectDb() {
  const credentialPath = findCredentialsPath();
  if (getApps().length === 0) {
    if (credentialPath) {
      const serviceAccount = JSON.parse(fs.readFileSync(credentialPath, 'utf8'));
      initializeApp({ credential: cert(serviceAccount) });
    } else {
      initializeApp({ credential: applicationDefault() });
    }
  }
  db = getFirestore();
  console.log('✅ Firebase Firestore connected');
}

/**
 * Application shutdown ke waqt Firestore client ko gracefully band karta hai.
 */
export async function disconnectDb() {
  if (db) {
    await db.terminate();
    db = null;
  }
  console.log(' Firebase connection closed.');
}
