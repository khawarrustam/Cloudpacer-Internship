/**
 * =============================================================================
 * MODEL LAYER — Sequelize `Todo` model + association (MVC Pattern)
 * =============================================================================
 * MVC mein "Model" data ki shakal aur rules rakhta hai. Yeh Sequelize model
 * `todos` table ki shakal batata hai; business rules (title clean karna,
 * reminder ka waqt nikalna, aik dafa complete karna) `todoModel.js` mein hain.
 *
 * Column names snake_case hain (`is_completed`, `owner_uid`) taa-ke API ka JSON
 * frontend ke liye bilkul wahi rahe jo `todoResponse()` banata hai.
 *
 * Table migration banati hai: `migrations/20261209000100-create-todos.cjs`.
 * =============================================================================
 */

import { DataTypes } from 'sequelize';

import { sequelize } from '../db/sequelize.js';
import { Priority, ReminderOption } from './todoModel.js';
import { User } from './User.js';

// ── Sequelize ────────────────────────────────────────────────────────────────
//   sequelize.define('Todo', { ...columns }, { tableName: 'todos' })
//   This does NOT run SQL. It only describes the `todos` table for Sequelize.
// ── Actual SQL that created this table (from the migration) ──────────────────
//   CREATE TABLE IF NOT EXISTS "todos" (
//     "id"               UUID NOT NULL ,
//     "owner_uid"        UUID NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE,
//     "title"            VARCHAR(120) NOT NULL,
//     "priority"         VARCHAR(10) NOT NULL DEFAULT 'MEDIUM',
//     "is_completed"     BOOLEAN NOT NULL DEFAULT false,
//     "created_at"       TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
//     "completed_at"     TIMESTAMP WITH TIME ZONE,
//     "due_at"           TIMESTAMP WITH TIME ZONE,
//     "reminder_option"  VARCHAR(10) NOT NULL DEFAULT 'NONE',
//     "reminder_at"      TIMESTAMP WITH TIME ZONE,
//     "reminder_email"   VARCHAR(254),
//     "reminder_sent_at" TIMESTAMP WITH TIME ZONE,
//     PRIMARY KEY ("id")
//   );
//   ALTER TABLE todos ADD CONSTRAINT todos_title_length CHECK (char_length(title) BETWEEN 3 AND 120);
//   ALTER TABLE todos ADD CONSTRAINT todos_priority_allowed CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH'));
//   ALTER TABLE todos ADD CONSTRAINT todos_completed_at_matches CHECK (is_completed = (completed_at IS NOT NULL));
//   ALTER TABLE todos ADD CONSTRAINT todos_reminder_option_allowed CHECK (reminder_option IN ('NONE', '1_MINUTE', '1_HOUR', '1_DAY', '3_DAYS', 'CUSTOM'));
//   ALTER TABLE todos ADD CONSTRAINT todos_reminder_before_due CHECK (reminder_at IS NULL OR (due_at IS NOT NULL AND reminder_at < due_at));
//   CREATE INDEX "todos_owner_created_idx" ON "todos" ("owner_uid", "created_at");
//   CREATE INDEX "todos_due_reminders_idx" ON "todos" ("reminder_at") WHERE "is_completed" = false AND "reminder_sent_at" IS NULL;
// ── Model rule → SQL rule ────────────────────────────────────────────────────
//   validate: { len: [3, 120] }      (JavaScript)  ↔  CHECK (char_length(title) BETWEEN 3 AND 120)  (database)
//   validate: { isIn: [Priority] }   (JavaScript)  ↔  CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH'))
//   defaultValue: Priority.MEDIUM                  →  DEFAULT 'MEDIUM'
//   DataTypes.BOOLEAN, defaultValue: false         →  BOOLEAN NOT NULL DEFAULT false
//   The model checks first (nice error); the CHECK is the last safety net.
export const Todo = sequelize.define(
  'Todo',
  {
    id: { type: DataTypes.UUID, primaryKey: true },
    owner_uid: { type: DataTypes.UUID, allowNull: false },
    title: {
      type: DataTypes.STRING(120),
      allowNull: false,
      // Second safety net; the main rule is validateTitle() in todoModel.js.
      validate: { len: [3, 120] },
    },
    priority: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: Priority.MEDIUM,
      validate: { isIn: [Object.values(Priority)] },
    },
    is_completed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    completed_at: { type: DataTypes.DATE, allowNull: true },
    due_at: { type: DataTypes.DATE, allowNull: true },
    reminder_option: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: ReminderOption.NONE,
      validate: { isIn: [Object.values(ReminderOption)] },
    },
    reminder_at: { type: DataTypes.DATE, allowNull: true },
    reminder_email: { type: DataTypes.STRING(254), allowNull: true },
    reminder_sent_at: { type: DataTypes.DATE, allowNull: true },
  },
  {
    tableName: 'todos',
    // We manage created_at ourselves, so Sequelize must not add createdAt/updatedAt.
    timestamps: false,
  },
);

// One user has many todos; each todo belongs to one user (owner_uid foreign key).
// ── Sequelize ────────────────────────────────────────────────────────────────
//   User.hasMany(Todo) / Todo.belongsTo(User)
//   These lines also run NO SQL. The real link is the foreign key in the table:
//     "owner_uid" UUID NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE
// ── Actual SQL Sequelize sends IF you use the association ────────────────────
//   User.findByPk('a1b2c3d4-...', { include: 'todos' })  →
//   SELECT "User"."id", "User"."email", "User"."display_name", "User"."password_hash",
//          "User"."google_sub", "User"."github_sub", "User"."created_at",
//          "todos"."id" AS "todos.id", "todos"."owner_uid" AS "todos.owner_uid",
//          "todos"."title" AS "todos.title", "todos"."priority" AS "todos.priority",
//          "todos"."is_completed" AS "todos.is_completed", "todos"."created_at" AS "todos.created_at",
//          "todos"."completed_at" AS "todos.completed_at", "todos"."due_at" AS "todos.due_at",
//          "todos"."reminder_option" AS "todos.reminder_option", "todos"."reminder_at" AS "todos.reminder_at",
//          "todos"."reminder_email" AS "todos.reminder_email", "todos"."reminder_sent_at" AS "todos.reminder_sent_at"
//   FROM "users" AS "User"
//   LEFT OUTER JOIN "todos" AS "todos" ON "User"."id" = "todos"."owner_uid"
//   WHERE "User"."id" = 'a1b2c3d4-0000-4000-8000-000000000001';
// ── Same thing in simple SQL ─────────────────────────────────────────────────
//   SELECT u.*, t.* FROM users u LEFT JOIN todos t ON u.id = t.owner_uid WHERE u.id = 'a1b2c3d4-...';
//   (This project does not call include; controllers filter by owner_uid instead.)
// ── ON DELETE CASCADE in action ──────────────────────────────────────────────
//   DELETE FROM users WHERE id = 'a1b2c3d4-...';
//   -- PostgreSQL also deletes every row in todos WHERE owner_uid = 'a1b2c3d4-...'
User.hasMany(Todo, { foreignKey: 'owner_uid', as: 'todos', onDelete: 'CASCADE' });
Todo.belongsTo(User, { foreignKey: 'owner_uid', as: 'owner' });
