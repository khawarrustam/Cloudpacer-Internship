# TodoFlow MVC API

The **main backend** of TodoFlow: a **Node.js + Express 5** REST API built with
the traditional Model-View-Controller (MVC) pattern, storing users and todos in
**PostgreSQL** through the **Sequelize ORM**. The React frontend
(`frontend/`) uses this API on port **8001**.

## Capabilities

- Email/password signup and login (PBKDF2 password hashing, HS256 JWT)
- Google and GitHub login (server-side verification)
- Protected todo CRUD: every user sees and changes only their own todos
- Due dates and email reminders (1 minute, 1 hour, 1 day, 3 days, or custom)
- Background reminder job that sends emails through Resend
- Completing a todo inside a transaction with a row lock (no double completion)
- Sequelize migrations, foreign keys, CHECK constraints and indexes
- Zod request validation with `{ "detail": "..." }` JSON errors
- The real SQL next to every Sequelize call, as comments in the code

## Architecture

```text
HTTP request (React app or Postman)
    |
    v
Middleware      cors -> express.json -> requireAuth (for /todos)
    |
    v
Controller      Express routes: validate, call the model, query the database, respond
    |       \
    v        v
Model          View
Rules + ORM    Zod request schemas and response shapes
    |
    v
PostgreSQL      users, todos (Sequelize)        Resend (reminder emails)
```

MVC uses fewer files than the DDD implementation, but controllers know more
about persistence and orchestration. See the
[architecture comparison](../../docs/architecture.md).

## Project structure

```text
backend/MVC/
|-- server.js                 Express app, middleware, routers, error handler, reminder job
|-- package.json
|-- .env.example              Copy to .env
|-- .sequelizerc              Tells sequelize-cli where its config and migrations are
|-- sequelize.config.cjs      Database connection for sequelize-cli (reads .env)
|-- migrations/               Files that create the tables (run by sequelize-cli)
|   |-- 20261209000000-create-users.cjs
|   `-- 20261209000100-create-todos.cjs
`-- src/
    |-- config.js             Loads and validates .env
    |-- db/sequelize.js       Runtime PostgreSQL connection pool used by the app
    |-- controllers/          authController.js, todoController.js
    |-- middleware/           requireAuth.js (Bearer token -> req.user)
    |-- models/               User.js, Todo.js (Sequelize), userModel.js, todoModel.js (rules)
    |-- views/                authViews.js, todoViews.js, httpError.js
    |-- helpers/              security.js (hashing, JWT), oauth.js, reminderEmail.js
    `-- jobs/                 reminderJob.js
```

**Why `migrations/` and `src/db/` are separate:** `migrations/` and
`sequelize.config.cjs` are used only by the `sequelize-cli` tool when you build
or change tables (`npm run db:migrate`). `src/db/sequelize.js` is the connection
the running server uses for every request. The CLI files are `.cjs` because the
tool loads them with `require()`, while the app uses ES modules.

## Requirements

- Node.js 20 or newer
- PostgreSQL
- Optional: Google OAuth client ID, GitHub OAuth app, Resend API key

## Setup

```powershell
cd backend\MVC
npm install
Copy-Item .env.example .env
```

Edit `backend/MVC/.env`. The two required values:

```env
MVC_DATABASE_URL=postgresql://postgres:your-password@localhost:5432/todoflow_mvc
AUTH_TOKEN_SECRET=a-long-random-secret
```

Use a **separate database** from the DDD backend. The variable is called
`MVC_DATABASE_URL` (not `POSTGRESQL_URL`) so it never picks up the DDD
backend's `POSTGRESQL_URL` from your terminal or Windows environment.

Create the database and tables:

```powershell
npm run db:create
npm run db:migrate
```

## Running locally

```powershell
npm run dev
```

API: <http://127.0.0.1:8001>. The server checks that PostgreSQL is reachable
and that the `users` and `todos` tables exist before it starts listening.
Set `LOG_SQL=true` in `.env` to print every SQL statement Sequelize runs.

## Database

| Command | What it does |
|---|---|
| `npm run db:create` | Creates the database named in `MVC_DATABASE_URL` |
| `npm run db:migrate` | Runs pending migrations |
| `npm run db:migrate:status` | Shows which migrations ran |
| `npm run db:migrate:undo` | Reverts the last migration |

Tables:

- `users`: `id` (UUID PK), `email` (UNIQUE), `display_name`, `password_hash`
  (NULL for Google/GitHub-only accounts), `google_sub`, `github_sub` (partial
  unique indexes), `created_at`.
- `todos`: `id` (UUID PK), `owner_uid` (FK to `users.id`, `ON DELETE CASCADE`),
  `title`, `priority`, `is_completed`, `created_at`, `completed_at`, `due_at`,
  `reminder_option`, `reminder_at`, `reminder_email`, `reminder_sent_at`.
  CHECK constraints for title length, priority, reminder option,
  `completed_at` matching `is_completed`, and reminder before due date.
  Indexes: `(owner_uid, created_at)` and a partial index for due reminders.

## API endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/` | No | Health check |
| `POST` | `/auth/signup` | No | Create an account, returns a JWT |
| `POST` | `/auth/login` | No | Log in, returns a JWT |
| `POST` | `/auth/google` | No | Log in with a Google ID token |
| `POST` | `/auth/github` | No | Log in with a GitHub OAuth code |
| `GET` | `/todos` | Bearer | List my todos, newest first |
| `GET` | `/todos/{todo_id}` | Bearer | Get one of my todos |
| `POST` | `/todos` | Bearer | Create a todo (optional due date and reminder) |
| `PATCH` | `/todos/{todo_id}/complete` | Bearer | Complete a todo |
| `DELETE` | `/todos/{todo_id}` | Bearer | Delete a todo |

Status codes: 201 created, 204 deleted, 400 business rule, 401 not logged in,
404 not found (or another user's todo), 422 invalid body.

Test with [`postman/mvc-api.postman_collection.json`](../../postman/mvc-api.postman_collection.json):
run **Signup** first; the token is saved and sent automatically.

## Email reminders

When a todo has a reminder, `reminder_at` is calculated and stored.
`src/jobs/reminderJob.js` runs every `REMINDER_SCAN_INTERVAL_SECONDS`, finds
due reminders, sends them through Resend, and only then sets
`reminder_sent_at`. A failed send is retried on the next scan; a stable
idempotency key prevents duplicate emails. Without `RESEND_API_KEY` the job is
off and the API still works.

## DDD comparison

| Concern | MVC (this backend) | DDD backend |
|---|---|---|
| Business rules | Functions in `todoModel.js`, `userModel.js` | Entities and value objects |
| Workflow | Controllers | Application services |
| Persistence | Controllers call Sequelize models directly | Repository interfaces and adapters |
| Databases | PostgreSQL (Sequelize) | PostgreSQL (`pg`), MongoDB or Firestore |
| Best fit | Small, straightforward services | Complex and evolving domains |

## Troubleshooting

- **`Missing required setting: MVC_DATABASE_URL`:** create `backend/MVC/.env` from `.env.example`.
- **`Table "users" not found. Run: npm run db:migrate`:** run the migrations.
- **`password authentication failed`:** check the user and password in `MVC_DATABASE_URL`.
- **Browser shows a CORS error:** add the frontend URL to `CORS_ORIGINS`.
- **Google or GitHub login says "not configured":** fill the related values in `.env`.
- **Port 8001 is busy:** set `MVC_PORT` in `.env` (and `VITE_API_URL` in `frontend/.env`).

## Related documentation

- [Repository run guide](../../README.md)
- [DDD backend documentation](../DDD/README.md)
- [Architecture comparison](../../docs/architecture.md)
- [Postman collections](../../postman/)
