/**
 * =============================================================================
 * MODEL LAYER — Sequelize `User` model (MVC Pattern)
 * =============================================================================
 * `users` table ki shakal. Login, signup aur Google/GitHub linking ke rules
 * `userModel.js` mein hain; yeh file sirf table ko JavaScript class banati hai.
 * Table migration banati hai: `migrations/20261209000000-create-users.cjs`.
 * =============================================================================
 */

import { DataTypes } from 'sequelize';

import { sequelize } from '../db/sequelize.js';

// ── Sequelize ────────────────────────────────────────────────────────────────
//   sequelize.define('User', { ...columns }, { tableName: 'users' })
//   This does NOT run SQL. It only tells Sequelize what the `users` table looks
//   like, so User.create / User.findOne know which columns to use.
// ── Actual SQL that created this table (from the migration) ──────────────────
//   CREATE TABLE IF NOT EXISTS "users" (
//     "id"            UUID NOT NULL ,
//     "email"         VARCHAR(254) NOT NULL UNIQUE,
//     "display_name"  VARCHAR(100) NOT NULL DEFAULT 'User',
//     "password_hash" TEXT,
//     "google_sub"    VARCHAR(255),
//     "github_sub"    VARCHAR(255),
//     "created_at"    TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
//     PRIMARY KEY ("id")
//   );
//   CREATE UNIQUE INDEX "users_google_sub_unique" ON "users" ("google_sub") WHERE "google_sub" IS NOT NULL;
//   CREATE UNIQUE INDEX "users_github_sub_unique" ON "users" ("github_sub") WHERE "github_sub" IS NOT NULL;
// ── Model field → SQL column ─────────────────────────────────────────────────
//   DataTypes.UUID, primaryKey: true      →  "id" UUID NOT NULL, PRIMARY KEY ("id")
//   DataTypes.STRING(254), unique: true   →  VARCHAR(254) NOT NULL UNIQUE
//   allowNull: true                       →  no NOT NULL (column may be NULL)
//   defaultValue: DataTypes.NOW           →  DEFAULT now()
//   DataTypes.DATE                        →  TIMESTAMP WITH TIME ZONE
//   validate: { isEmail: true }           →  NO SQL. Checked in JavaScript before the INSERT.
//   timestamps: false                     →  no automatic "createdAt"/"updatedAt" columns
export const User = sequelize.define(
  'User',
  {
    id: { type: DataTypes.UUID, primaryKey: true },
    email: {
      type: DataTypes.STRING(254),
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    display_name: { type: DataTypes.STRING(100), allowNull: false, defaultValue: 'User' },
    // NULL for Google/GitHub-only accounts. Never the plain password.
    password_hash: { type: DataTypes.TEXT, allowNull: true },
    google_sub: { type: DataTypes.STRING(255), allowNull: true },
    github_sub: { type: DataTypes.STRING(255), allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'users',
    timestamps: false,
  },
);
