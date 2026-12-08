/**
 * Migration 2: create the `todos` table (runs after users, because of the foreign key).
 *
 * The database enforces the same rules as the model, as a last line of defense:
 * title length, allowed priorities and reminder options, completed_at set only
 * when completed, and every todo belonging to an existing user.
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('todos', {
      id: { type: Sequelize.UUID, primaryKey: true, allowNull: false },
      owner_uid: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
      },
      title: { type: Sequelize.STRING(120), allowNull: false },
      priority: { type: Sequelize.STRING(10), allowNull: false, defaultValue: 'MEDIUM' },
      is_completed: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
      completed_at: { type: Sequelize.DATE, allowNull: true },
      due_at: { type: Sequelize.DATE, allowNull: true },
      reminder_option: { type: Sequelize.STRING(10), allowNull: false, defaultValue: 'NONE' },
      reminder_at: { type: Sequelize.DATE, allowNull: true },
      reminder_email: { type: Sequelize.STRING(254), allowNull: true },
      reminder_sent_at: { type: Sequelize.DATE, allowNull: true },
    });

    const check = (name, sql) => queryInterface.sequelize.query(
      `ALTER TABLE todos ADD CONSTRAINT ${name} CHECK (${sql})`,
    );
    await check('todos_title_length', 'char_length(title) BETWEEN 3 AND 120');
    await check('todos_priority_allowed', "priority IN ('LOW', 'MEDIUM', 'HIGH')");
    await check('todos_completed_at_matches', 'is_completed = (completed_at IS NOT NULL)');
    await check(
      'todos_reminder_option_allowed',
      "reminder_option IN ('NONE', '1_MINUTE', '1_HOUR', '1_DAY', '3_DAYS', 'CUSTOM')",
    );
    await check('todos_reminder_before_due', 'reminder_at IS NULL OR (due_at IS NOT NULL AND reminder_at < due_at)');

    // GET /todos: WHERE owner_uid = ? ORDER BY created_at DESC
    await queryInterface.addIndex('todos', ['owner_uid', 'created_at'], { name: 'todos_owner_created_idx' });
    // Reminder job: only unsent reminders of open todos are scanned.
    await queryInterface.addIndex('todos', ['reminder_at'], {
      name: 'todos_due_reminders_idx',
      where: { is_completed: false, reminder_sent_at: null },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('todos');
  },
};
