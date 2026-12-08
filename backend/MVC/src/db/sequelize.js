/**
 * =============================================================================
 * DATABASE LAYER — PostgreSQL connection through the Sequelize ORM (MVC)
 * =============================================================================
 * ORM (Object Relational Mapper) ka matlab: SQL tables ko JavaScript classes ki
 * tarah use karna. `Todo.findAll()` likho, Sequelize khud
 * `SELECT ... FROM todos` bana kar PostgreSQL ko bhejta hai.
 *
 * Yeh file sirf connection banati hai. Tables migrations se bante hain
 * (`npm run db:migrate`), `sequelize.sync()` se nahi, taa-ke har schema change
 * aik reviewed, versioned file ho.
 *
 * Kahan Connected Hai:
 * - `src/models/Todo.js` isi `sequelize` instance par model define karta hai.
 * - `server.js` startup par `connectDatabase()` aur shutdown par
 *   `disconnectDatabase()` chalata hai.
 * =============================================================================
 */

import { Sequelize } from 'sequelize';

import { settings } from '../config.js';

// One Sequelize instance = one connection pool shared by every request.
export const sequelize = new Sequelize(settings.postgresqlUrl, {
  dialect: 'postgres',
  logging: settings.logSql ? (sql) => console.log(`   🗄️  SQL: ${sql}`) : false,
  pool: { max: 10, min: 0, idle: 10_000 },
});

/**
 * Startup check:
 * 1. `authenticate()` runs `SELECT 1+1` to prove the URL and password work.
 * 2. Confirms the `users` and `todos` tables exist, so a missing migration
 *    fails with a clear message instead of a 500 on the first request.
 */
export async function connectDatabase() {
  // Sequelize:  sequelize.authenticate()
  // Actual SQL: SELECT 1+1 AS result
  // (a tiny query that only proves the URL, user and password work)
  await sequelize.authenticate();
  for (const table of ['users', 'todos']) {
    // Sequelize:  sequelize.getQueryInterface().tableExists('users')
    // Actual SQL: SELECT table_name FROM information_schema.tables
    //             WHERE table_schema = 'public' AND table_name = 'users'
    // (information_schema is PostgreSQL's built-in list of all tables)
    if (!(await sequelize.getQueryInterface().tableExists(table))) {
      throw new Error(`Table "${table}" not found. Run: npm run db:migrate`);
    }
  }
  console.log('✅ PostgreSQL connected through Sequelize');
}

/** Close every pooled connection during shutdown. */
export async function disconnectDatabase() {
  await sequelize.close();
  console.log(' PostgreSQL connection closed.');
}
