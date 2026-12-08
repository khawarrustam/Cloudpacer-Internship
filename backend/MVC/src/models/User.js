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
