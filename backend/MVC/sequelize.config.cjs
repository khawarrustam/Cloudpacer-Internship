// sequelize-cli configuration (used by `npm run db:create` and `npm run db:migrate`).
// Reads the same backend/MVC/.env file as the running app.
//
// The URL is split into separate fields on purpose: if sequelize-cli receives a
// "postgresql://..." URL it treats "postgresql" as the dialect name and
// db:create fails. Passing dialect: 'postgres' with plain fields avoids that.
const path = require('path');

require('dotenv').config({ path: path.resolve(__dirname, '.env'), quiet: true });

if (!process.env.MVC_DATABASE_URL) {
  throw new Error('Missing MVC_DATABASE_URL in backend/MVC/.env');
}

const url = new URL(process.env.MVC_DATABASE_URL);

const connection = {
  dialect: 'postgres',
  host: url.hostname,
  port: Number(url.port || 5432),
  username: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: decodeURIComponent(url.pathname.slice(1)),
};

module.exports = {
  development: connection,
  test: connection,
  production: connection,
};
