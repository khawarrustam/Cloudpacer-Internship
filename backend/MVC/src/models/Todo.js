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
User.hasMany(Todo, { foreignKey: 'owner_uid', as: 'todos', onDelete: 'CASCADE' });
Todo.belongsTo(User, { foreignKey: 'owner_uid', as: 'owner' });
