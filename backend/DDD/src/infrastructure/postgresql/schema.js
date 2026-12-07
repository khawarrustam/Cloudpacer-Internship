/**
 * PostgreSQL table creation and safe, additive migrations.
 * Runs at startup; never deletes existing data.
 */

/** Create or extend `users` for password, Google, and GitHub login. */
export async function ensureAuthTable(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      display_name TEXT NOT NULL,
      password_hash TEXT,
      google_sub TEXT,
      github_sub TEXT
    )
  `);
  // Existing password-only table ko data loss ke baghair migrate karte hain.
  await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS google_sub TEXT');
  await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS github_sub TEXT');
  await pool.query('ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL');
  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS users_google_sub_unique
    ON users (google_sub) WHERE google_sub IS NOT NULL
  `);
  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS users_github_sub_unique
    ON users (github_sub) WHERE github_sub IS NOT NULL
  `);
}

/** Create or extend `todos`, including the reminder columns. */
export async function ensureTodoTable(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS todos (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      priority TEXT NOT NULL,
      is_completed BOOLEAN NOT NULL,
      created_at TIMESTAMPTZ NOT NULL,
      completed_at TIMESTAMPTZ,
      owner_uid TEXT NOT NULL,
      due_at TIMESTAMPTZ,
      reminder_at TIMESTAMPTZ,
      reminder_email TEXT,
      reminder_sent_at TIMESTAMPTZ,
      reminder_option TEXT NOT NULL DEFAULT 'NONE'
    )
  `);
  const reminderColumns = [
    'ALTER TABLE todos ADD COLUMN IF NOT EXISTS due_at TIMESTAMPTZ',
    'ALTER TABLE todos ADD COLUMN IF NOT EXISTS reminder_at TIMESTAMPTZ',
    'ALTER TABLE todos ADD COLUMN IF NOT EXISTS reminder_email TEXT',
    'ALTER TABLE todos ADD COLUMN IF NOT EXISTS reminder_sent_at TIMESTAMPTZ',
    "ALTER TABLE todos ADD COLUMN IF NOT EXISTS reminder_option TEXT NOT NULL DEFAULT 'NONE'",
  ];
  for (const statement of reminderColumns) {
    await pool.query(statement);
  }
  await pool.query(`
    CREATE INDEX IF NOT EXISTS todos_due_reminders_index
    ON todos (reminder_at)
    WHERE is_completed = FALSE AND reminder_sent_at IS NULL
  `);
}
