# TodoFlow DDD Backend

A beginner-readable **Node.js + Express** backend with professional DDD
boundaries. The same selected database stores both accounts and todos.

The evidence, placement rules, and restructuring prompt are recorded in
[`ARCHITECTURE.md`](ARCHITECTURE.md).

For request flows, demo plan, limitations, and viva preparation, read
[`BACKEND_PRESENTATION_GUIDE.md`](../../docs/BACKEND_PRESENTATION_GUIDE.md)
(its file-by-file section still describes the earlier Python/FastAPI layout).

Email reminder ka beginner-friendly complete flow:
[`EMAIL_REMINDER_SERVICE_GUIDE.md`](../../docs/EMAIL_REMINDER_SERVICE_GUIDE.md).

GitHub login ka short Roman-Urdu complete flow:
[`GITHUB_LOGIN_INTEGRATION_GUIDE.md`](../../docs/GITHUB_LOGIN_INTEGRATION_GUIDE.md).

## Structure

```text
backend/DDD/
|-- server.js                  Entry point: load settings, start Express + scheduler
|-- src/
|   |-- app.js                 Composition root and Express app
|   |-- config.js              Validated environment settings
|   |-- logging.js             Bilingual request flow logs
|   |-- domain/                Todo/auth/reminder rules and ports
|   |-- application/           Auth, todo, and reminder use cases + DTOs
|   |-- infrastructure/        Database/security/Resend implementations
|   `-- presentation/          Thin routers, controllers, middleware, schemas
|-- ARCHITECTURE.md            Research and layer placement contract
|-- package.json
`-- .env.example
```

Detailed adapter modules remain small and explicit:

```text
src/infrastructure/
|-- security.js                PBKDF2 passwords, Google ID tokens, HS256 JWTs
|-- githubOAuth.js
|-- repositoryFactory.js
|-- resendEmailSender.js
|-- reminderScheduler.js
|-- firestore/
|   |-- restClient.js
|   |-- authRepository.js
|   |-- todoRepository.js
|   `-- todoMapper.js
|-- mongodb/
|   |-- authRepository.js
|   `-- todoRepository.js
`-- postgresql/
    |-- schema.js
    |-- authRepository.js
    `-- todoRepository.js
```

HTTP endpoints remain thin under `presentation/routers/`. Request validation
(Zod), service calls, and HTTP error translation live in focused
`presentation/controllers/` modules. The `currentUser` middleware verifies the
Bearer token for every `/todos` route.

## Dependency direction

```text
routers -> controllers -> application -> domain
infrastructure -------------> domain
src/app.js -> all outer layers for dependency wiring
```

- Domain contains no Express, Zod, or database-driver imports.
- Application coordinates workflows without HTTP or database queries.
- Infrastructure implements repository contracts for external databases.
- Presentation handles HTTP validation, auth middleware, and status codes.
- `src/app.js` is the API composition root that chooses concrete adapters.
- Infrastructure `ReminderScheduler` runs beside the API on an interval timer
  and calls the application reminder use case.

## Install

Requires Node.js 20 or newer.

```powershell
cd backend\DDD
npm install
```

Copy `.env.example` to `.env` and set every listed variable. `src/config.js`
contains no runtime defaults—values come from `.env` or terminal environment
overrides, and a missing value stops startup with a clear message. Inactive
database fields may retain safe local/sample values. Keep `AUTH_TOKEN_SECRET`
private. Set `GOOGLE_CLIENT_ID` to the Web OAuth client ID also used by
`frontend/.env`; a client secret is not used for this Google Identity Services
flow.

GitHub OAuth ke liye `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, aur
`GITHUB_REDIRECT_URI` backend `.env` mein set karein. Frontend `.env` mein sirf
public `VITE_GITHUB_CLIENT_ID` aur matching `VITE_GITHUB_REDIRECT_URI` rakhein;
client secret frontend mein kabhi nahi jata.

For reminders, add a Resend API key and sender to `.env`:

```env
RESEND_API_KEY=re_your_key
REMINDER_EMAIL_FROM=TodoFlow <reminders@your-verified-domain.com>
REMINDER_SCAN_INTERVAL_SECONDS=30
REMINDER_BATCH_SIZE=50
```

## Run and select a database

Stop the backend before switching, then run one option:

```powershell
$env:DATABASE = "firestore"
npm run dev

$env:DATABASE = "mongodb"
npm run dev

$env:DATABASE = "postgresql"
npm run dev
```

`npm run dev` uses `node --watch` to restart on file changes; `npm start` runs
once. Terminal variables override `.env` values.

## Email reminders

The UI supports no reminder, 1 minute, 1 hour, 1 day, 3 days, or a custom time
before the todo due date. Exact UTC reminder state is saved in the same selected
database as the todo.

Only one backend terminal is needed. `server.js` starts the reminder scheduler
after the HTTP server is listening and stops it on shutdown.

The scheduler scans persistent reminders on an interval and sends through Resend.
The selected database—not scheduler memory—is the reminder source of truth, so
a restart does not lose reminders. After provider success the scheduler saves
`reminder_sent_at`; a stable Resend idempotency key makes short retries safe.
Completed or deleted todos are not emailed. Scans never overlap. This beginner
setup should run one Node process; a multi-instance deployment needs one
dedicated scheduler or a distributed lock.

## Database-specific accounts

Firestore, MongoDB, and PostgreSQL accounts are independent. The same email may
sign up in all three databases and receives a different UID in each database.
A token issued for one database is rejected after switching to another.
Tokens are standard three-part HS256 JWTs created and verified with
`jsonwebtoken`.

Google login follows the same isolation rule. The backend verifies Google's ID
token (`google-auth-library`) and stable `sub`, then finds or creates a local
user only in the active database. Therefore the same Google account receives
three different local UIDs when first used in Firestore, MongoDB, and
PostgreSQL. An existing same-email password account in one database is linked
only inside that database when Google is authoritative for the email (Gmail or
Google Workspace).

GitHub login bhi same isolation rule follow karta hai. Backend OAuth code ko
server-side exchange karke verified email aur stable numeric GitHub ID leta hai.
Access token save nahi hota. Same verified email active database ke existing
local account se link hoti hai; dusri database mein phir bhi separate UID banti
hai.

- Firestore accounts: `auth_users` collection
- MongoDB accounts: `users` collection
- PostgreSQL accounts: `users` table

Passwords are stored as salted PBKDF2-SHA256 hashes, never plain text.

### Compatibility with the earlier Python backend

The Node.js backend reads and writes the same data shapes as the earlier
FastAPI version: same tables/collections, same `salt:hash` password format
(120,000 PBKDF2 iterations), same JWT claims, and the same environment
variables. Existing accounts, todos, and unexpired sessions keep working.
Only `BACKEND_RELOAD` is no longer used—choose `npm run dev` or `npm start`
instead.

## Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/` | Health check and active database |
| `POST` | `/auth/signup` | Create account in active database |
| `POST` | `/auth/login` | Login from active database |
| `POST` | `/auth/google` | Verify Google and login/create in active database |
| `POST` | `/auth/github` | Verify GitHub and login/create in active database |
| `GET` | `/todos` | List current user's todos |
| `POST` | `/todos` | Create todo with optional due date/reminder |
| `PATCH` | `/todos/{id}/complete` | Complete todo |
| `DELETE` | `/todos/{id}` | Delete todo |

Errors always return JSON shaped as `{ "detail": "message" }`. Request
validation failures return HTTP 422.

## URLs

- API: <http://127.0.0.1:8000>
- API exploration: the [Postman collections](../../postman/)

## Verify the backend

```powershell
node --check server.js
npm ls --depth=0
```

## Logs and comments

Request logs still show Presentation, Auth, Application, and Infrastructure in
English plus Roman Urdu. Public boundary functions use concise What/When/How
comments so the reason and layer responsibility stay aligned with the code.

For the complete frontend-to-database Google flow, read
[`docs/GOOGLE_LOGIN_INTEGRATION_GUIDE.md`](../../docs/GOOGLE_LOGIN_INTEGRATION_GUIDE.md).

For the complete GitHub OAuth flow, read
[`docs/GITHUB_LOGIN_INTEGRATION_GUIDE.md`](../../docs/GITHUB_LOGIN_INTEGRATION_GUIDE.md).
