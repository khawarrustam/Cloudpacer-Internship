/**
 * Migration 1: create the `users` table.
 *
 * up()   runs on `npm run db:migrate`
 * down() runs on `npm run db:migrate:undo`
 *
 * password_hash is NULL for accounts created only through Google or GitHub.
 * google_sub / github_sub are the stable provider ids; partial unique indexes
 * allow many NULLs but never two users with the same provider id.
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('users', {
      id: { type: Sequelize.UUID, primaryKey: true, allowNull: false },
      email: { type: Sequelize.STRING(254), allowNull: false, unique: true },
      display_name: { type: Sequelize.STRING(100), allowNull: false, defaultValue: 'User' },
      password_hash: { type: Sequelize.TEXT, allowNull: true },
      google_sub: { type: Sequelize.STRING(255), allowNull: true },
      github_sub: { type: Sequelize.STRING(255), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
    });

    await queryInterface.addIndex('users', ['google_sub'], {
      name: 'users_google_sub_unique',
      unique: true,
      where: { google_sub: { [Sequelize.Op.ne]: null } },
    });
    await queryInterface.addIndex('users', ['github_sub'], {
      name: 'users_github_sub_unique',
      unique: true,
      where: { github_sub: { [Sequelize.Op.ne]: null } },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('users');
  },
};
