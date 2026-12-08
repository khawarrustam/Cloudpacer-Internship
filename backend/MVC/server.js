/**
 * =============================================================================
 * ENTRY POINT — Express App Configuration & Lifecycle (MVC Pattern)
 * =============================================================================
 * Yeh file pooray Todo MVC project ka Entry Point (Main Starting File) hai.
 * Express application banana, database connect karna, routes mount karna,
 * reminder job chalana aur server start karna isi file ka kaam hai.
 *
 * Chalanay Ka Tareeqa:
 *   npm run db:migrate   (first time: create users and todos tables)
 *   npm run dev          (auto-restart on file changes)
 *   npm start            (normal run)
 *
 * MVC vs Clean Architecture / DDD ka Farq:
 * - MVC mein wiring bohot direct hai: Controller ka router mount hota hai,
 *   aur controller direct Sequelize model (database) se judaa hota hai.
 * - DDD mein `src/app.js` Dependency Injection karta hai (Repository choose
 *   karta hai, Services banata hai, aur unhe Express routes mein inject karta hai).
 *
 * Kahan Connected Hai:
 * - `src/controllers/*.js` ke routers yahan mount hote hain.
 * - `src/db/sequelize.js`: PostgreSQL startup par connect, shutdown par close.
 * - `src/jobs/reminderJob.js`: email reminders ka background scan.
 * =============================================================================
 */

import cors from 'cors';
import express from 'express';

import { settings } from './src/config.js';
import authRouter from './src/controllers/authController.js';
import todoRouter from './src/controllers/todoController.js';
import { connectDatabase, disconnectDatabase } from './src/db/sequelize.js';
import { startReminderJob } from './src/jobs/reminderJob.js';
import { HttpError } from './src/views/httpError.js';

const app = express();

// Only the frontend origins listed in CORS_ORIGINS may call this API from a browser.
app.use(cors({ origin: settings.corsOrigins, credentials: true }));
// JSON request bodies ko parse karta hai.
app.use(express.json());

// ---------------------------------------------------------------------------
// HEALTH CHECK ENDPOINT
// ---------------------------------------------------------------------------
app.get('/', (_req, res) => {
  res.json({ status: 'ok', architecture: 'MVC', database: 'postgresql' });
});

// Controllers ke routers ko main app mein shaamil karna.
app.use('/auth', authRouter);
app.use('/todos', todoRouter);

// ---------------------------------------------------------------------------
// ERROR HANDLER: har error ko `{ "detail": "..." }` JSON mein badalta hai,
// taake frontend (api/errors.js) aur Postman same format parhen.
// ---------------------------------------------------------------------------
// eslint-disable-next-line no-unused-vars
app.use((error, _req, res, _next) => {
  if (error instanceof HttpError) {
    return res.status(error.status).json({ detail: error.detail });
  }
  if (error?.type === 'entity.parse.failed') {
    return res.status(422).json({ detail: 'Request body must be valid JSON.' });
  }
  console.error('❌ Unexpected error:', error);
  return res.status(500).json({ detail: 'Internal Server Error' });
});

// ---------------------------------------------------------------------------
// STARTUP & SHUTDOWN LIFECYCLE
// ---------------------------------------------------------------------------
await connectDatabase();

const server = app.listen(settings.port, settings.host, () => {
  console.log(`🚀 Todo MVC API running at http://${settings.host}:${settings.port}`);
});
const stopReminderJob = startReminderJob();

async function shutdown() {
  stopReminderJob();
  server.close();
  await disconnectDatabase();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
