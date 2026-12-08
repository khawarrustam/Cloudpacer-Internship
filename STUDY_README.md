# STUDY_README: TodoFlow Interview Guide

Personal study guide for **Rana Khawar Ali**.
Target role: **Full Stack Software Engineer (React/NodeJS), WAMO Labs, Lahore**.

This guide is built only from the real code in this repository. Every claim points
to a file and a function. When something is not in the project, it says
**Not used in this project**. When you must not claim something, it says
**DO NOT CLAIM**.

**Focus of this guide: the MVC backend (`backend/MVC`) comes first.** Part A teaches the
MVC backend completely. Part B covers the whole project (React frontend, the DDD backend,
weak areas, trick questions, backend concepts) and is the second step.

## How to use this guide

| If you have | Read |
|---|---|
| 15 minutes | A5 (MVC pitch) and A15 (MVC cheat sheet) |
| 1 hour | Part A: A1 to A5, A10, A15 |
| 1 day | All of Part A, then Section 13 Priority 1 and 2 |
| 7 days | Follow Section 8 (Study Plan, MVC first) |

> **Roman Urdu Tip:** Poori guide aik din mein parhne ki koshish mat karo. Pehle Cheat Sheet aur Pitch, phir apni kamzori wale sections. Thora thora roz, lekin roz.

### Honesty notes (read first)

1. **Two versions of the backend exist.**
   * Branch `main`: the original backend in **Python/FastAPI** (most of your 59 commits).
   * Branch `feature/node-express-backend` (this branch): the same backend rewritten in
     **Node.js + Express**, committed on 2026-12-08 as a learning branch.
2. The Node version is new. Before the interview, read every file in `backend/MVC` first
   (start with `server.js`, `src/controllers/` and `src/models/`), then `backend/DDD/src`, until you can explain them without notes. If asked, say: "I first built it in FastAPI,
   then rewrote the backend in Express to learn Node, keeping the same API."
3. **DO NOT CLAIM** years of Node.js production experience. Claim what is true: you designed
   the architecture, the API, the database model and the frontend, and you ported the backend
   to Express.
4. Secrets: `backend/MVC/.env`, `backend/DDD/.env`, `frontend/.env` and `backend/DDD/serviceAccountKey.json`
   exist on your computer. They are ignored by `.gitignore` and `git log` shows they were
   never committed. Keep it that way. If one ever leaks, rotate it.

> **Roman Urdu Tip:** Interview mein sirf woh bolo jo code mein dikha sakte ho. Agar koi
> cheez nahi ki, seedha bolo "maine production mein use nahi ki, lekin main samajhta hoon
> aur project mein aise add karunga". Imaandari senior engineers ko bohat pasand hai.

---

## Table of contents

**PART A: MVC BACKEND (PRIMARY FOCUS)**

* A1. What the MVC backend is, and honest facts
* A2. Folder structure, run, and test with Postman
* A3. Request flow: React click to PostgreSQL and back
* A4. File by file walkthrough (Model, View, Controller, Database)
* A5. My MVC pitch and STAR stories
* A6. Node.js and Express in my MVC code
* A7. REST API design of the MVC API
* A8. OOP and SOLID in the MVC code (with refactor)
* A9. Database: PostgreSQL + Sequelize (real code and real SQL)
* A10. Honest MVC code review
* A11. 25 MVC interview questions
* A12. MVC practice tasks and JD gap upgrades inside MVC
* A13. MVC vs DDD: the same feature built both ways
* A14. 8 MVC trick questions
* A15. MVC one page cheat sheet

**PART B: WHOLE PROJECT (FRONTEND, DDD BACKEND, WEAK AREAS)**

1. Project Snapshot
2. My Pitch
3. Job Skill Mapping Table
4. Deep Dives (a to i)
5. Honest Code Review
6. 40 Project Questions
7. Practice Tasks From My Project
8. Study Plan
9. Glossary
10. One Page Cheat Sheet
11. JD Gap Closing Plan
12. Responsibility Questions
13. MY PERSONAL WEAKNESS RECOVERY GUIDE
14. 20 TRICK QUESTIONS BASED ON MY WEAKNESSES
15. BACKEND CONCEPTS (18 concepts, 10 points each)

---

# PART A: MVC BACKEND (PRIMARY FOCUS)

## A1. What the MVC backend is, and honest facts

`backend/MVC` is the **main backend** of TodoFlow: a **Node.js + Express 5** REST API built
with the classic **Model, View, Controller** pattern. It stores users and todos in
**PostgreSQL** through the **Sequelize ORM**, issues its own **JWT** login tokens, supports
**Google** and **GitHub** login, and sends **email reminders** through **Resend**. It runs on
**port 8001**, and the React frontend uses it (`VITE_API_URL=http://127.0.0.1:8001`).

| Part | Meaning in my MVC code | Files |
|---|---|---|
| **Model** | Table shapes (Sequelize) and business rules | `backend/MVC/src/models/User.js`, `backend/MVC/src/models/Todo.js`, `backend/MVC/src/models/todoModel.js`, `backend/MVC/src/models/userModel.js` |
| **View** | The JSON contract: Zod request schemas and response shapers | `backend/MVC/src/views/todoViews.js`, `backend/MVC/src/views/authViews.js`, `backend/MVC/src/views/httpError.js` |
| **Controller** | Express routes: validate, call the model, query the database, respond | `backend/MVC/src/controllers/todoController.js`, `backend/MVC/src/controllers/authController.js` |
| **Middleware** | Bearer token check that sets `req.user` | `backend/MVC/src/middleware/requireAuth.js` |
| **Helpers** | Password hashing + JWT, Google/GitHub verification, reminder email | `backend/MVC/src/helpers/security.js`, `backend/MVC/src/helpers/oauth.js`, `backend/MVC/src/helpers/reminderEmail.js` |
| **Job** | Background reminder scan | `backend/MVC/src/jobs/reminderJob.js` |
| **Database** | Runtime connection pool, and migrations that build the tables | `backend/MVC/src/db/sequelize.js`, `backend/MVC/migrations/`, `backend/MVC/sequelize.config.cjs` |
| **Entry point** | Express app, middleware, routers, error handler, startup | `backend/MVC/server.js` |

> **Roman Urdu Tip:** Table ki har row ka aik file naam yaad karo. Interviewer "kahan likha hai?" pooche to foran file ka naam bolna, yahi tumhara saboot hai.

### Honest facts you must know before the interview

1. **The frontend runs on the MVC API.** I tested it in the browser: signup, add a task with a
   due date and a 1 hour reminder, complete, log out, log in again, delete. Every request went
   to port 8001.
2. **History (be ready to tell it):** MVC started as a small Firestore + Firebase comparison
   backend (commit `4cd08d0`), was moved from FastAPI to Express (commit `076ab68`), and in
   December 2026 was moved to **PostgreSQL + Sequelize**, with Firebase removed and JWT auth,
   per user todos, reminders, Google and GitHub login added. This is a **learning branch**.
   **DO NOT CLAIM** production experience with it.
3. **Tested, but no test files in the repo.** The API was checked with 35 live checks and the
   browser, but those test scripts are not committed. **DO NOT CLAIM** "I have automated tests
   in my project" until you add them (A12).
4. **Google and GitHub login** are implemented and their error paths were tested, but a real
   Google or GitHub account sign in was not run end to end. Say "implemented and verified with
   invalid tokens", not more.
5. **Not used in the MVC backend:** TypeScript, committed automated tests, helmet, rate limiting,
   pagination, refresh tokens, Docker, AWS.
6. **Secrets:** `backend/MVC/.env` holds the database URL, JWT secret, OAuth secret and Resend
   key. It is ignored by `.gitignore`. Never commit it.

> **Roman Urdu Tip:** MVC ko teen dabbon ki tarah yaad rakho: Model = data aur rules, View =
> JSON ki shakal, Controller = manager jo request leta, model se kaam karwata aur jawab deta
> hai. Aur yaad rakho: ab frontend isi MVC API par chalta hai, port 8001.

---

## A2. Folder structure, run, and test with Postman

```text
backend/MVC/
|-- server.js                 Express app, middleware, routers, error handler, reminder job
|-- package.json              express, cors, zod, sequelize, pg, jsonwebtoken, google-auth-library, resend
|-- .env.example              copy to .env
|-- .sequelizerc              tells sequelize-cli where its config and migrations are
|-- sequelize.config.cjs      database connection for sequelize-cli (reads .env)
|-- migrations/
|   |-- 20261209000000-create-users.cjs
|   `-- 20261209000100-create-todos.cjs
`-- src/
    |-- config.js             loads and validates .env
    |-- db/sequelize.js       runtime connection pool + startup check
    |-- controllers/          authController.js, todoController.js
    |-- middleware/           requireAuth.js
    |-- models/               User.js, Todo.js, userModel.js, todoModel.js
    |-- views/                authViews.js, todoViews.js, httpError.js
    |-- helpers/              security.js, oauth.js, reminderEmail.js
    `-- jobs/                 reminderJob.js
```

**Why `migrations/` and `src/db/` are separate:** migrations and `sequelize.config.cjs` are
used only by the `sequelize-cli` tool when you build or change tables. `src/db/sequelize.js`
is the connection the running server uses on every request. The CLI files are `.cjs` because
the tool loads them with `require()`, while the app uses ES modules.

**Run:**

```powershell
cd backend\MVC
npm install
Copy-Item .env.example .env
npm run db:create
npm run db:migrate
npm run dev
```

Required in `.env`: `MVC_DATABASE_URL` and `AUTH_TOKEN_SECRET`. The variable is named
`MVC_DATABASE_URL`, not `POSTGRESQL_URL`, so it never picks up the DDD backend's value from the
terminal or Windows environment (a real bug I hit; see STAR 2 in A5).

**Test:** `postman/mvc-api.postman_collection.json` (14 requests). Run **Signup** first: it
creates a fresh account and saves `auth_token`, which the collection sends as a Bearer token.

> **Roman Urdu Tip:** Run karne ka order yaad rakho: install, `.env` banao, database banao,
> migrate, phir `npm run dev`. Migration ke baghair server khud bata deta hai "Run: npm run db:migrate".

---

## A3. Request flow: React click to PostgreSQL and back

Example: a logged in user adds "Prepare WAMO interview" with a 1 hour reminder.

```text
[1]  AddTodoForm.jsx handleSubmit()  builds { title, priority, due_at, reminder_option, custom_reminder_at }
[2]  todosSlice.js createTodo thunk -> todoApi.create() -> apiClient.post('/todos', data)
[3]  client.js interceptor            adds "Authorization: Bearer <jwt>"
        |   POST http://127.0.0.1:8001/todos
        v
[4]  server.js     cors({ origin: CORS_ORIGINS })  then  express.json()
[5]  server.js     app.use('/todos', todoRouter)
[6]  todoController.js  router.use(requireAuth)
[7]  requireAuth.js     findUserForToken(token)
                        readToken() verifies signature + expiry (jsonwebtoken)
                        SELECT ... FROM "users" WHERE "id" = <uid> AND "email" = <email>
                        sets req.user = { uid, email }
[8]  todoController.js  router.post('/')  ->  parseBody(CreateTodoRequest, req.body)   (Zod, 422 on bad shape)
[9]  todoModel.js       createTodoObject({ title, priority, ownerUid: req.user.uid, ownerEmail, dueAt, ... })
                        validateTitle (trim, 3 to 120), validatePriority, buildReminder (due minus 1 hour)
                        model errors -> HttpError(400)
[10] Todo.js (Sequelize) Todo.create(todo)
                        INSERT INTO "todos" (...) VALUES ($1, ... $12) RETURNING ...
[11] todoViews.js       todoResponse(saved.toJSON())   11 public fields, dates as ISO strings
[12] controller         res.status(201).json(...)
        |
        v
[13] todosSlice.js      createTodo.fulfilled -> state.items.push(todo) -> UI shows the new row
[14] reminderJob.js     at reminder time: SELECT due reminders -> Resend email -> UPDATE reminder_sent_at
```

> **Roman Urdu Tip:** Flow ko teen hisson mein bolo: frontend (form, thunk, interceptor),
> backend (auth middleware, controller, model, Sequelize), aur wapsi (response, Redux, UI).
> Phir aakhir mein reminder job. Yeh poori kahani 60 second mein sunani aani chahiye.

---

## A4. File by file walkthrough

### A4.1 `backend/MVC/server.js`

```js
app.use(cors({ origin: settings.corsOrigins, credentials: true }));
app.use(express.json());
app.get('/', (_req, res) => { res.json({ status: 'ok', architecture: 'MVC', database: 'postgresql' }); });
app.use('/auth', authRouter);
app.use('/todos', todoRouter);
app.use((error, _req, res, _next) => { /* HttpError -> { detail }, bad JSON -> 422, else 500 */ });

await connectDatabase();
const server = app.listen(settings.port, settings.host, ...);
const stopReminderJob = startReminderJob();
```

* CORS allows only the frontend origins from `CORS_ORIGINS`.
* Top level `await connectDatabase()` (ES modules) means no request arrives before PostgreSQL
  and both tables are confirmed.
* `shutdown()` on `SIGINT`/`SIGTERM` stops the reminder timer, closes the server, closes the pool.

> **Roman Urdu Tip:** `server.js` sirf wiring hai: middleware, routers, error handler, startup.
> Business rule yahan kabhi nahi. Error handler hamesha sab se aakhir mein.

### A4.2 `backend/MVC/src/config.js`

Loads `backend/MVC/.env` with dotenv, then builds a frozen `settings` object. `required()`
stops startup with `Missing required setting: MVC_DATABASE_URL (add it to backend/MVC/.env)`.
`positiveInteger()` validates numbers. `isConfigured()` treats `replace-with-...` placeholders
as "not set", so Google, GitHub and Resend are optional.

> **Roman Urdu Tip:** "Fail fast": ghalat config par server foran ruk jaye aur saaf bata de kya
> missing hai. Production mein yeh ghanton ki debugging bachata hai.

### A4.3 `backend/MVC/src/db/sequelize.js` and the migrations

```js
export const sequelize = new Sequelize(settings.postgresqlUrl, {
  dialect: 'postgres',
  logging: settings.logSql ? (sql) => console.log(`   🗄️  SQL: ${sql}`) : false,
  pool: { max: 10, min: 0, idle: 10_000 },
});
export async function connectDatabase() {
  await sequelize.authenticate();                       // SQL: SELECT 1+1 AS result
  for (const table of ['users', 'todos']) {
    if (!(await sequelize.getQueryInterface().tableExists(table))) {
      throw new Error(`Table "${table}" not found. Run: npm run db:migrate`);
    }
  }
}
```

* **One Sequelize instance = one connection pool** (max 10) shared by every request.
* `LOG_SQL=true` prints every SQL statement: the best way to learn what the ORM does.
* Tables are built by **migrations** (`migrations/*.cjs`), never by `sequelize.sync()`.

> **Roman Urdu Tip:** Pool = rickshaw stand. Har request naya connection nahi banati, stand se
> leti hai aur wapas chhor deti hai. Aur tables migration se bante hain, `sync()` se nahi.

### A4.4 Models: `User.js`, `Todo.js` (Sequelize)

```js
export const Todo = sequelize.define('Todo', {
  id: { type: DataTypes.UUID, primaryKey: true },
  owner_uid: { type: DataTypes.UUID, allowNull: false },
  title: { type: DataTypes.STRING(120), allowNull: false, validate: { len: [3, 120] } },
  priority: { type: DataTypes.STRING(10), allowNull: false, defaultValue: Priority.MEDIUM,
    validate: { isIn: [Object.values(Priority)] } },
  /* is_completed, created_at, completed_at, due_at, reminder_option, reminder_at,
     reminder_email, reminder_sent_at */
}, { tableName: 'todos', timestamps: false });

User.hasMany(Todo, { foreignKey: 'owner_uid', as: 'todos', onDelete: 'CASCADE' });
Todo.belongsTo(User, { foreignKey: 'owner_uid', as: 'owner' });
```

* snake_case attributes keep the API JSON identical to what the frontend reads.
* `timestamps: false` because I manage `created_at` myself.
* The association lets me write `Todo.findAll({ include: 'owner' })` (a JOIN) when needed.

> **Roman Urdu Tip:** `hasMany` aur `belongsTo` hamesha jori mein: aik user ke bohat todos, har
> todo aik user ka. Database mein yehi rishta foreign key `owner_uid` hai.

### A4.5 Models: `todoModel.js` (rules)

* `validateTitle()` trims and enforces 3 to 120 characters.
* `validatePriority()` returns `LOW`, `MEDIUM` or `HIGH`, or throws `InvalidPriorityError`.
* `buildReminder()` turns the user's choice into dates: a reminder needs a due date, the due date
  must be in the future, and the reminder must be in the future and before the due date. Dates
  without a timezone are rejected.
* `createTodoObject({...})` builds the row; id, owner and timestamps come from the server.
* `markCompleted(todo)` returns a **new object** and throws `TodoAlreadyCompletedError` if done.
* `reminderIsDue(todo, now)` is used by the reminder job.

> **Roman Urdu Tip:** Rules ko chhote pure functions mein rakhne ka faida: test karna aasaan,
> database ki zaroorat nahi. `markCompleted` purana object nahi badalta, naya deta hai.

### A4.6 Models: `userModel.js` (account rules)

* `signup()`: password at least 6, email trimmed and lowercased, `hashPassword()`, then
  `User.create()`. A duplicate email is caught as Sequelize `UniqueConstraintError` (the database
  UNIQUE index, so two parallel signups can never both win) and returned as 400.
* `login()`: one message `Invalid email or password.` for both "no user" and "wrong password",
  so attackers cannot probe which emails exist.
* `loginWithGoogle()` / `loginWithGitHub()`: find by provider id, else by email; create the user,
  or link the provider. Google links an existing password account only for Gmail or Workspace
  emails (the `hd` claim), to prevent account takeover.
* `findUserForToken()`: verifies the JWT and checks the user still exists.

> **Roman Urdu Tip:** Login error message hamesha aik jaisa rakho. Agar "email nahi mili" aur
> "password ghalat" alag bataoge to hacker pata laga lega ke kaun si email registered hai.

### A4.7 `backend/MVC/src/middleware/requireAuth.js`

```js
export async function requireAuth(req, _res, next) {
  const [scheme, token] = (req.get('authorization') ?? '').split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) throw new HttpError(401, 'Not authenticated');
  try { req.user = await findUserForToken(token); }
  catch (error) {
    if (error instanceof InvalidTokenError || error instanceof AuthError) throw new HttpError(401, error.message);
    throw error;
  }
  next();
}
```

Mounted once with `router.use(requireAuth)` in `todoController.js`, so **every** todo route is
protected. A 401 makes the frontend's Axios interceptor log the user out.

> **Roman Urdu Tip:** Middleware aik darbaan hai: token nahi to andar nahi (401). Token sahi ho
> to `req.user` par naam likh deta hai, aur controller wahi naam owner ke taur par use karta hai.

### A4.8 Helpers: `security.js`, `oauth.js`, `reminderEmail.js`

* `security.js`: **async** `crypto.pbkdf2` (120,000 iterations, random salt, `salt:hash`),
  `timingSafeEqual` comparison, `createToken()` (HS256, `sub`, `email`, expiry from
  `AUTH_TOKEN_EXPIRE_MINUTES`), `readToken()` (expired gives "Session expired").
* `oauth.js`: `verifyGoogleCredential()` with google-auth-library (signature, audience, verified
  email); `exchangeGitHubCode()` exchanges the code with the client secret on the server and
  accepts only a **verified** email.
* `reminderEmail.js`: builds HTML (title HTML escaped) and text, sends with Resend using an
  **idempotency key** `todo-reminder/<id>/<timestamp>`.

> **Roman Urdu Tip:** Async hashing ka faida: password hash hote waqt doosri requests nahi
> rukti. Sync version poore server ko rok deta hai, kyunke Node ka JavaScript thread aik hai.

### A4.9 `backend/MVC/src/jobs/reminderJob.js`

Every `REMINDER_SCAN_INTERVAL_SECONDS`: select open, unsent, due reminders (partial index),
send each through Resend, and **only after success** set `reminder_sent_at`. A `running` flag
prevents overlapping scans. Without `RESEND_API_KEY` the job is off and the API still works.

> **Roman Urdu Tip:** "Pehle bhejo, phir mark karo." Agar pehle mark kar diya aur email fail
> hui to reminder hamesha ke liye kho jayega. Idempotency key dobara bhejne par duplicate rokti hai.

### A4.10 Controllers: `todoController.js`, `authController.js`

* `todoController.js`: 5 routes; every query filters by `owner_uid: req.user.uid`; ids are
  checked against a UUID pattern (a non UUID id returns 404 instead of a database error);
  complete runs in a **transaction with `FOR UPDATE`**; delete is **one statement** whose row
  count decides 204 or 404. Each Sequelize call has the real SQL as a comment above it.
* `authController.js`: `/signup` (201), `/login`, `/google`, `/github`; `translate()` maps
  `SignupError` to 400 and `AuthError` to 401.

> **Roman Urdu Tip:** Har Sequelize line ke upar SQL comment parho. Interview mein "yeh line
> kaunsi SQL banati hai?" poocha jaye to tumhare paas seedha jawab hoga.

---

## A5. My MVC pitch and STAR stories

### 30 second pitch

"TodoFlow is a full stack task manager. The backend is a Node.js and Express REST API in the MVC
pattern on PostgreSQL with the Sequelize ORM. Models hold the rules and the table shapes, Zod
views define the JSON contract, and controllers coordinate. It has JWT authentication with Google
and GitHub login, every user sees only their own todos, completing a todo runs in a transaction
with a row lock, and a background job sends reminder emails. The React and Redux frontend runs on
this API, and the schema is managed with Sequelize migrations."

> **Roman Urdu Tip:** Pitch ka order: kya hai, stack, MVC ke teen hisse, auth, database ki
> khaas baatein (transaction, migrations), frontend. Ruk ruk ke, smile ke sath.

### 2 minute pitch

"TodoFlow lets users manage tasks with priorities, due dates and email reminders.

The backend is Express 5 in MVC. `server.js` adds CORS for the frontend origin, JSON parsing,
the `/auth` and `/todos` routers, and one error handler that always returns `{ detail }`. It
checks PostgreSQL and the tables before listening.

**Models:** Sequelize models `User` and `Todo` map the tables, with a `hasMany` and `belongsTo`
association. Rules live in small functions: titles are trimmed to 3 to 120 characters, and
reminder times are calculated and validated. Account rules hash passwords with async PBKDF2,
return the same message for any failed login, and only auto link Google for Gmail or Workspace
emails.

**Views:** Zod schemas reject a bad body with 422, and `todoResponse` sends only public fields.

**Controllers:** a `requireAuth` middleware verifies the JWT and sets `req.user`; every query
filters by `owner_uid`, so another user's todo is simply 404. Completing a todo uses a
transaction with `SELECT ... FOR UPDATE`, so two parallel requests give one 200 and one 400.

**Database:** two migrations create `users` and `todos` with a foreign key, CHECK constraints
and indexes, including a partial index for the reminder job.

Next I would add pagination, rate limiting, committed Jest tests and TypeScript, and extract a
service layer, which is what my DDD backend shows."

> **Roman Urdu Tip:** 2 minute pitch mein "agla qadam" zaroor bolo (pagination, tests,
> TypeScript). Is se lagta hai tum apni kamiyan jaante ho aur seekh rahe ho.

### STAR 1: Design decision: moving MVC from Firestore to PostgreSQL with migrations

* **Situation:** the MVC backend stored todos in Firestore with no owner, no constraints and
  no auth on todo routes; the frontend could not use it.
* **Task:** make MVC the main backend with relational data and real security.
* **Action:** added `users` and `todos` tables through Sequelize migrations
  (`migrations/20261209000000-create-users.cjs`, `migrations/20261209000100-create-todos.cjs`)
  with a foreign key, CHECK constraints and indexes; Sequelize models with an association;
  JWT auth with `requireAuth`; per user queries; and pointed the frontend to port 8001.
* **Result:** the full UI works on MVC (verified in the browser), and the database itself
  rejects invalid rows (tested: a 2 character title, an unknown priority and a completed todo
  without `completed_at` are all refused). *Add your own reflection on the trade offs.*

> **Roman Urdu Tip:** Design story mein "pehle kya tha, kyun badla, kya kiya, kya hasil hua"
> chaar hisse rakho. Aur trade off zaroor bolo: Firestore setup aasaan tha, PostgreSQL rishte
> aur constraints deta hai.

### STAR 2: Hardest bug: the backend silently pointed at the wrong database

* **Situation:** after creating `backend/MVC/.env` with database `todoflow_mvc`, the config
  still resolved to `todoflow`, the DDD backend's database.
* **Task:** find why `.env` was ignored before running migrations that could clash with DDD tables.
* **Action:** printed only the database name from settings, then checked the environment and
  found a **Windows user level `POSTGRESQL_URL`** variable. dotenv never overrides existing
  environment variables. I renamed the MVC setting to `MVC_DATABASE_URL` in `config.js`,
  `sequelize.config.cjs` and `.env.example`, so the two backends can never share it.
* **Result:** MVC now always uses its own database; I verified the name before migrating.

> **Roman Urdu Tip:** Is bug ka sabaq: dotenv pehle se mojood environment variable ko nahi
> badalta. Jab `.env` ki value "kaam na kare", sab se pehle terminal aur Windows ke variables
> check karo. Interview mein yeh real debugging story bohat strong hai.

### STAR 3: A tooling bug and a race condition

* **Situation:** `npm run db:create` failed with "Dialect postgresql does not support
  db:create", and separately, two parallel "complete" requests both returned 200.
* **Action:** for the first, I learned that sequelize-cli reads `postgresql://` as the dialect
  name, so `sequelize.config.cjs` now splits the URL into host, port, user and database with
  `dialect: 'postgres'`. For the second, I wrapped complete in `sequelize.transaction()` with
  `lock: transaction.LOCK.UPDATE` (`SELECT ... FOR UPDATE`).
* **Result:** migrations create the database cleanly, and the race test now gives exactly one
  200 and one 400.

> **Roman Urdu Tip:** Race condition ka hal yaad rakho: transaction ke andar row lock
> (`FOR UPDATE`). Doosri request intezar karti hai, phir dekhti hai ke todo pehle hi complete
> ho chuka hai, aur 400 deti hai.

---

## A6. Node.js and Express in my MVC code

| Concept | Where in MVC | What to say |
|---|---|---|
| Middleware order | `server.js`: `cors`, `express.json`, `/auth`, `/todos` (`requireAuth` first), error handler | "Body parsing before routes, auth before todo handlers, error handler last." |
| Authentication | `requireAuth.js`, `security.js` `readToken()` | "JWT signature and expiry, then the user must still exist." |
| Authorization | `owner_uid: req.user.uid` in every todo query | "Ownership in the WHERE clause; another user's todo is 404." |
| Validation | Zod in `views/` (422) + model rules (400) | "Shape first, then business rules." |
| Errors | `HttpError`, error handler in `server.js` | "Express 5 forwards errors thrown in async handlers and middleware." |
| CORS | `cors({ origin: settings.corsOrigins })` | "Only the frontend origins can call the API from a browser." |
| Async I/O | every Sequelize call is awaited | "Node serves other requests while PostgreSQL works." |
| CPU work | async `pbkdf2` in `security.js` | "Hashing runs on the libuv thread pool, not the main thread." |
| Config | `config.js` `required()` | "Startup fails fast on missing settings." |
| Security headers, rate limit | none | "**Not used**: I would add helmet and express-rate-limit on `/auth`." |

**Questions:**

1. **[Basic] What happens to `GET /todos` without a token?** `requireAuth` throws
   `HttpError(401, 'Not authenticated')`; the error handler returns `{ "detail": "Not authenticated" }`.
2. **[Medium] Authentication vs authorization in your MVC code?** Authentication is
   `requireAuth` proving who you are from the JWT. Authorization is `owner_uid = req.user.uid` in
   every query, deciding which rows you may touch.
3. **[Hard] Why check the user in the database if the JWT is valid?** A valid signature only
   proves we issued the token. `findUserForToken()` also confirms the account still exists, so a
   deleted user's token stops working (tested: 401 "This account no longer exists").

> **Roman Urdu Tip:** Express sawalon ka jawab `server.js` ki order se shuru karo, phir
> `requireAuth`, phir controller. Order samajh aa gaya to aadhe sawal khud hal ho jaate hain.

---

## A7. REST API design of the MVC API

| Method | Path | Auth | Body | Success | Errors |
|---|---|---|---|---|---|
| GET | `/` | No | none | 200 | |
| POST | `/auth/signup` | No | `{email, password, display_name?}` | 201 `{uid, email, token, message}` | 422, 400 duplicate |
| POST | `/auth/login` | No | `{email, password}` | 200 | 422, 401 |
| POST | `/auth/google` | No | `{credential}` | 200 | 422, 401 |
| POST | `/auth/github` | No | `{code}` | 200 | 422, 401 |
| GET | `/todos` | Bearer | none | 200 my todos, newest first | 401 |
| GET | `/todos/:todoId` | Bearer | none | 200 | 404, 401 |
| POST | `/todos` | Bearer | `{title, priority?, due_at?, reminder_option?, custom_reminder_at?}` | 201 | 422, 400, 401 |
| PATCH | `/todos/:todoId/complete` | Bearer | none | 200 | 400, 404, 401 |
| DELETE | `/todos/:todoId` | Bearer | none | 204 | 404, 401 |

**Good:** nouns, correct verbs, 201 and 204, one `{ detail }` error shape, owner from the token,
404 for another user's todo (hides existence).

| Problem | Fix |
|---|---|
| `/complete` is an action in the URL | `PATCH /todos/:todoId` with `{ "is_completed": true }` |
| No pagination | `GET /todos?limit=20&before=<created_at>` with `Todo.findAll({ where: { owner_uid, created_at: { [Op.lt]: before } }, limit })` |
| No update of title or priority | `PATCH /todos/:todoId` with a partial body |
| No versioning | `/api/v1/...` |

> **Roman Urdu Tip:** REST mein URL "cheez" batata hai aur method "kaam". `/complete` mein kaam
> URL mein aa gaya. Yeh khud point karo aur fix batao, maturity dikhti hai.

---

## A8. OOP and SOLID in the MVC code (with refactor)

| Concept | Real example |
|---|---|
| Classes and inheritance | `sequelize.define()` creates classes `User` and `Todo` that extend Sequelize's `Model`; error classes `InvalidTitleError extends Error`, `HttpError extends Error` (adds `status`, `detail`) |
| Encapsulation | `settings` is frozen; password hashing details hidden behind `hashPassword()` and `passwordMatches()` |
| Abstraction | `Todo.create()` hides the INSERT; `findUserForToken()` hides JWT + lookup |
| Polymorphism | `translate()` in `authController.js` treats `SignupError` and `AuthError` differently with `instanceof`; `row.update()` works for any model instance |
| Composition | `Todo.belongsTo(User)`: a todo has an owner |

| SOLID | MVC status |
|---|---|
| **S** | Partly broken: `todoController.js` does HTTP, calls Sequelize, manages the transaction and logs |
| **O** | Broken for storage: changing the database means editing controllers |
| **L** | Fine: any `HttpError` works in the error handler |
| **I** | Fine: small focused modules (`security.js`, `oauth.js`) |
| **D** | Broken: controllers import the `Todo` model directly instead of receiving a repository |

**Refactor (service + repository):**

```js
// src/repositories/TodoRepository.js
export class TodoRepository { async findOwned(_id, _ownerUid, _tx) { throw new Error('Not implemented'); } }

// src/repositories/SequelizeTodoRepository.js
export class SequelizeTodoRepository extends TodoRepository {
  async findOwned(id, ownerUid, transaction) {
    return Todo.findOne({ where: { id, owner_uid: ownerUid }, transaction, lock: transaction?.LOCK.UPDATE });
  }
}

// src/services/TodoService.js
export class TodoService {
  constructor(repo) { this.repo = repo; }                      // D: injected
  async complete(id, ownerUid) {
    return sequelize.transaction(async (tx) => {
      const row = await this.repo.findOwned(id, ownerUid, tx);
      if (!row) throw new TodoNotFoundError(id);
      const done = markCompleted(row.toJSON());               // rule stays in the model
      await row.update({ is_completed: true, completed_at: done.completed_at }, { transaction: tx });
      return row.toJSON();
    });
  }
}

// controller: only HTTP
router.patch('/:todoId/complete', async (req, res) => {
  res.json(todoResponse(await todoService.complete(req.params.todoId, req.user.uid)));
});
```

This is exactly the step from MVC toward my DDD backend (`backend/DDD/src/application/todoService.js`).

**Questions:**

1. **[Basic] Is your MVC model object oriented?** The Sequelize models are classes; the rules are
   functions on plain objects, which keeps them easy to test.
2. **[Medium] Which SOLID principle does your controller break?** Single responsibility and
   dependency inversion: it talks to Sequelize directly.
3. **[Hard] How would you test the complete workflow without PostgreSQL?** Inject a fake
   repository into `TodoService` after the refactor above.

> **Roman Urdu Tip:** OOP sawal mein apni kamzori maan kar refactor dikhana sab se strong jawab
> hai. Service aur repository nikalte hi S aur D theek ho jaate hain.

---

## A9. Database: PostgreSQL + Sequelize (real code)

### A9.1 My real tables (from the two migrations)

```sql
-- migrations/20261209000000-create-users.cjs
CREATE TABLE users (
  id            UUID PRIMARY KEY,
  email         VARCHAR(254) NOT NULL UNIQUE,
  display_name  VARCHAR(100) NOT NULL DEFAULT 'User',
  password_hash TEXT,                     -- NULL for Google/GitHub-only accounts
  google_sub    VARCHAR(255),
  github_sub    VARCHAR(255),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX users_google_sub_unique ON users (google_sub) WHERE google_sub IS NOT NULL;
CREATE UNIQUE INDEX users_github_sub_unique ON users (github_sub) WHERE github_sub IS NOT NULL;

-- migrations/20261209000100-create-todos.cjs
CREATE TABLE todos (
  id               UUID PRIMARY KEY,
  owner_uid        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title            VARCHAR(120) NOT NULL,
  priority         VARCHAR(10) NOT NULL DEFAULT 'MEDIUM',
  is_completed     BOOLEAN NOT NULL DEFAULT false,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at     TIMESTAMPTZ,
  due_at           TIMESTAMPTZ,
  reminder_option  VARCHAR(10) NOT NULL DEFAULT 'NONE',
  reminder_at      TIMESTAMPTZ,
  reminder_email   VARCHAR(254),
  reminder_sent_at TIMESTAMPTZ,
  CONSTRAINT todos_title_length CHECK (char_length(title) BETWEEN 3 AND 120),
  CONSTRAINT todos_priority_allowed CHECK (priority IN ('LOW','MEDIUM','HIGH')),
  CONSTRAINT todos_completed_at_matches CHECK (is_completed = (completed_at IS NOT NULL)),
  CONSTRAINT todos_reminder_option_allowed CHECK (reminder_option IN ('NONE','1_MINUTE','1_HOUR','1_DAY','3_DAYS','CUSTOM')),
  CONSTRAINT todos_reminder_before_due CHECK (reminder_at IS NULL OR (due_at IS NOT NULL AND reminder_at < due_at))
);
CREATE INDEX todos_owner_created_idx ON todos (owner_uid, created_at);
CREATE INDEX todos_due_reminders_idx ON todos (reminder_at) WHERE is_completed = false AND reminder_sent_at IS NULL;
```

(The real migrations write this with `queryInterface.createTable`, `addIndex` and raw
`ALTER TABLE ... ADD CONSTRAINT`; the SQL above is the result.)

> **Roman Urdu Tip:** Primary key = har row ki pehchaan, foreign key = rishta (`owner_uid`
> users se), UNIQUE = duplicate nahi, CHECK = rule database khud lagata hai. Yeh chaar lafz apne
> tables se misaal de kar samjhao.

### A9.2 Normalization check

* **1NF, 2NF:** atomic columns, single column keys. Pass.
* **3NF/BCNF:** `todos.reminder_email` copies the owner's email, so it depends on `owner_uid`.
  I keep it on purpose as a **snapshot** of where that reminder goes. Say "I know it is
  denormalized and why".

> **Roman Urdu Tip:** Normalization ka matlab: aik cheez aik jagah. Copy rakhi ho to wajah batao,
> warna interviewer ise ghalti samjhega.

### A9.3 Sequelize code and the real SQL it runs (captured with `LOG_SQL=true`)

| Use case | Sequelize (real code) | SQL PostgreSQL received |
|---|---|---|
| Signup (`userModel.js` `signup`) | `User.create({...})` | `INSERT INTO "users" ("id","email","display_name","password_hash","created_at") VALUES ($1,$2,$3,$4,$5) RETURNING ...;` |
| Login (`login`) | `User.findOne({ where: { email } })` | `SELECT "id", "email", ... FROM "users" AS "User" WHERE "User"."email" = 'sara@example.com';` |
| Token check (`findUserForToken`) | `User.findOne({ where: { id: uid, email } })` | `... WHERE "User"."id" = '<uuid>' AND "User"."email" = '...';` |
| Create todo | `Todo.create(todo)` | `INSERT INTO "todos" (... 12 columns ...) VALUES ($1, ... $12) RETURNING ...;` |
| List my todos | `Todo.findAll({ where: { owner_uid }, order: [['created_at','DESC']] })` | `SELECT ... FROM "todos" AS "Todo" WHERE "Todo"."owner_uid" = '<uuid>' ORDER BY "Todo"."created_at" DESC;` |
| Get one | `Todo.findOne({ where: { id, owner_uid } })` | `... WHERE "Todo"."id" = '<uuid>' AND "Todo"."owner_uid" = '<uuid>';` |
| Complete | `sequelize.transaction(...)` + `findOne({ lock })` + `row.update()` | `START TRANSACTION; SELECT ... FOR UPDATE; UPDATE "todos" SET "is_completed"=$1,"completed_at"=$2 WHERE "id" = $3; COMMIT;` |
| Delete | `Todo.destroy({ where: { id, owner_uid } })` | `DELETE FROM "todos" WHERE "id" = '<uuid>' AND "owner_uid" = '<uuid>'` |
| Reminder scan | `Todo.findAll({ where: {...}, order, limit })` | `... WHERE "Todo"."is_completed" = false AND "Todo"."reminder_sent_at" IS NULL AND ("Todo"."reminder_at" IS NOT NULL AND "Todo"."reminder_at" <= '<now>') ORDER BY "Todo"."reminder_at" ASC LIMIT 50;` |

Notice: inserts and updates use **bound parameters** (`$1`); reads embed values that Sequelize
**escapes**. Either way user input cannot change the SQL (no SQL injection).

> **Roman Urdu Tip:** ORM jaadu nahi, sirf SQL likhne ka JavaScript tareeqa hai. `LOG_SQL=true`
> karke dekho Sequelize kya bhejta hai. Interview mein pehle SQL likho, phir Sequelize.

### A9.4 Transactions, locking and race conditions

```js
const updated = await sequelize.transaction(async (transaction) => {
  const row = await Todo.findOne({
    where: { id: todoId, owner_uid: req.user.uid },
    transaction,
    lock: transaction.LOCK.UPDATE,        // SELECT ... FOR UPDATE
  });
  if (!row) throw notFound(todoId);       // ROLLBACK
  const completed = markCompleted(row.toJSON());   // throws if already done -> ROLLBACK
  await row.update({ is_completed: true, completed_at: completed.completed_at }, { transaction });
  return row.toJSON();                    // COMMIT
});
```

* **Managed transaction:** Sequelize commits when the callback returns and rolls back when it throws.
* **`FOR UPDATE`:** the second request waits for the first to commit, then sees
  `is_completed = true` and gets 400. Tested: two parallel completes give one 200, one 400.
* **Duplicate signup** needs no transaction: the UNIQUE index on `users.email` guarantees one
  winner; the other gets `UniqueConstraintError`, returned as 400.
* **Delete** is one statement, so it is atomic by itself.

> **Roman Urdu Tip:** "Pehle parho, phir likho" wala code transaction aur row lock ke baghair do
> requests mein ghalat ho sakta hai. Mere complete route mein yehi masla `FOR UPDATE` se hal hai.

### A9.5 Indexes and which query they help

| Index | Helps |
|---|---|
| `users.email` UNIQUE | login lookup, duplicate signup prevention |
| `users_google_sub_unique`, `users_github_sub_unique` (partial) | provider login lookup; one account per provider id |
| `todos_owner_created_idx (owner_uid, created_at)` | `GET /todos` filter + sort, `GET /todos/:id` with owner |
| `todos_due_reminders_idx` (partial) | the reminder scan |
| `todos.id`, `users.id` primary keys | token check, get one, update, delete |

> **Roman Urdu Tip:** Index wahan lagao jahan `WHERE` aur `ORDER BY` mein column aata hai.
> Partial index sirf zaroori rows rakhta hai, isliye chhota aur tez rehta hai.

### A9.6 Migrations vs `sync()`, eager vs lazy, N+1

* **Migrations:** versioned files, reviewed in Git, run with `npm run db:migrate`, undone with
  `npm run db:migrate:undo`, tracked in the `SequelizeMeta` table. `sync()` guesses and can drop
  or miss changes; I never call it.
* **Eager loading:** `Todo.findAll({ include: 'owner' })` gets todos and owners in one JOIN.
* **Lazy loading:** `user.getTodos()` runs a second query later.
* **N+1:** looping users and calling `getTodos()` for each is 1 + N queries; fix with `include`.
  My routes do not have N+1 today because each request reads one user's rows in one query.

> **Roman Urdu Tip:** N+1 pehchaanne ka tareeqa: loop ke andar query. Hal: `include` se aik hi
> JOIN query. Yeh Sequelize interview ka pakka sawal hai.

### A9.7 Predict the result (practice)

Data: users Sara (2 todos: one open, one done), Ali (0 todos).

1. `SELECT count(*) FROM todos WHERE owner_uid = '<Ali>';` gives **0**.
2. `DELETE FROM users WHERE id = '<Sara>';` then `SELECT count(*) FROM todos;` gives **0**
   (ON DELETE CASCADE removed her todos; tested in my run).
3. `INSERT INTO todos (id, owner_uid, title) VALUES (gen_random_uuid(), '<Sara>', 'ab');`
   gives an **error**: `todos_title_length` CHECK fails.
4. `UPDATE todos SET is_completed = true WHERE id = '<open todo>';` gives an **error**:
   `todos_completed_at_matches` needs `completed_at` too.

> **Roman Urdu Tip:** Output predict karne wale sawalon mein pehle constraints dekho (FK, CHECK,
> UNIQUE). Aksar "error aayega" hi sahi jawab hota hai.

**Questions:**

1. **[Basic] Why PostgreSQL for this app?** Users own todos (a relation), and I want a foreign
   key, UNIQUE email and CHECK rules enforced by the database.
2. **[Medium] Migrations or `sync()`? Why?** Migrations: versioned, reviewable, reversible, same
   result in every environment. `sync()` is guesswork.
3. **[Medium] How do you stop SQL injection with Sequelize?** Sequelize binds or escapes values;
   I never build SQL strings from input.
4. **[Hard] What exactly happens when two completes run at once?** First locks the row with
   `FOR UPDATE` and commits; second waits, reads `is_completed = true`, `markCompleted` throws,
   the transaction rolls back, and it returns 400.
5. **[Hard] Why does a non UUID id return 404 instead of 500?** The `id` column is UUID, so
   PostgreSQL would reject `"abc"` with an error; `assertValidId()` returns 404 before querying.

> **Roman Urdu Tip:** Database sawalon mein apne real index aur constraint ke naam lo
> (`todos_owner_created_idx`, `todos_title_length`). Naam yaad hon to jawab bohat confident lagta hai.

---

## A10. Honest MVC code review

### Fixed in the PostgreSQL rewrite

| Old problem | Fix now in code |
|---|---|
| No auth on todo routes | `requireAuth` middleware on the whole todo router |
| Todos had no owner | `owner_uid` FK + every query filters by it |
| Complete race (both 200) | transaction + `FOR UPDATE` |
| `cors()` open to all | `cors({ origin: settings.corsOrigins })` |
| Sync password hashing | async `pbkdf2` in `security.js` |
| No database constraints | FK, UNIQUE, CHECK constraints in migrations |
| Raw provider errors to clients | friendly `AuthError` messages |
| 101 character `display_name` gave a 500 (column is `VARCHAR(100)`) | Zod `z.string().trim().max(100)` in `authViews.js`, now a 422 (found by testing) |

> **Roman Urdu Tip:** Purani kami aur us ka fix saath bolo: "pehle auth nahi thi, ab `requireAuth` aur `owner_uid` hai". Is se tumhari seekhne ki raftaar dikhti hai.

### Still open

| # | Severity | Finding | Where | Fix |
|---|---|---|---|---|
| 1 | Medium | No rate limiting on `/auth/login` and `/auth/signup` | `server.js` | `express-rate-limit` |
| 2 | Medium | No pagination on `GET /todos` | `todoController.js` | `limit` + cursor (A7) |
| 3 | Medium | No committed automated tests | repo | Jest + Supertest (A12) |
| 4 | Medium | Controller mixes HTTP, Sequelize and transactions (SRP, DIP) | `todoController.js` | service + repository (A8) |
| 5 | Low | A reminder that keeps failing (for example a bad address) is retried on every scan forever | `reminderJob.js` | add `reminder_attempts` and stop after N |
| 6 | Low | Reminder job runs inside the API; several API instances would scan twice (the idempotency key limits duplicates) | `server.js`, `reminderJob.js` | one worker process, or `FOR UPDATE SKIP LOCKED` |
| 7 | Low | No helmet security headers | `server.js` | `app.use(helmet())` |
| 8 | Low | `server.js` connects and listens on import, so Supertest cannot import the app | `server.js` | move app creation to `src/app.js` |
| 9 | Low | Session lost on page refresh (frontend keeps the token in memory) | `frontend/src/features/auth/authSession.js` | refresh token in an httpOnly cookie |
| 10 | Low | Zod checks title length before trim, the model after, so `"   ab   "` gives 400 but `"ab"` gives 422 | `todoViews.js` | `z.string().trim().min(3).max(120)` |

> **Roman Urdu Tip:** Baqi kamiyan maan lena kamzori nahi. Har aik ke sath fix batao, jaise rate limit ke liye `express-rate-limit`. Yeh senior engineer wali soch hai.

### 5 MVC improvements I can speak about confidently

1. **Rate limiting** on `/auth` (finding 1).
2. **Cursor pagination** with the existing `(owner_uid, created_at)` index (finding 2).
3. **Limit failed reminder retries** with a `reminder_attempts` column (finding 5).
4. **Service + repository refactor** so controllers only handle HTTP (finding 4).
5. **Committed Jest + Supertest tests** after splitting `src/app.js` (findings 3 and 8).

> **Roman Urdu Tip:** Pehle batao kya theek kiya (auth, ownership, race), phir kya baqi hai
> (rate limit, pagination, tests). Is se interviewer ko tumhara safar aur imaandari dono dikhte hain.

---

## A11. 25 MVC interview questions

1. **[Basic] What is MVC in your project?** Model = Sequelize models + rule functions, View =
   Zod schemas + `todoResponse`, Controller = Express routers.
2. **[Basic] Which port and database?** Port 8001, PostgreSQL through Sequelize.
3. **[Basic] How does the frontend reach the API?** Axios in `frontend/src/api/client.js` with
   `VITE_API_URL=http://127.0.0.1:8001`, adding the Bearer token in an interceptor.
4. **[Basic] How do you create the tables?** `npm run db:migrate` runs the two migrations.
5. **[Basic] What is in your JWT?** `sub` (user id), `email`, `iat`, `exp`; HS256 with
   `AUTH_TOKEN_SECRET`.
6. **[Basic] How are passwords stored?** `salt:hash` with PBKDF2 SHA256, 120,000 iterations.
7. **[Basic] What status codes do you return?** 200, 201, 204, 400, 401, 404, 422, 500.
8. **[Medium] How does `requireAuth` work?** Reads the Bearer token, `readToken()` checks
   signature and expiry, `findUserForToken()` checks the user exists, sets `req.user`.
9. **[Medium] How do you stop one user reading another's todos?** `owner_uid: req.user.uid` in
   every `findAll`, `findOne` and `destroy`; another user's id returns 404.
10. **[Medium] Why 404 and not 403 for another user's todo?** It hides whether the id exists.
11. **[Medium] How do you prevent duplicate emails?** UNIQUE index; `UniqueConstraintError`
    becomes 400 "This email is already registered."
12. **[Medium] What does `buildReminder` check?** Valid option; reminder needs a due date; due
    date in the future; reminder in the future and before due; dates must have a timezone.
13. **[Medium] How does the reminder job avoid sending twice?** Marks `reminder_sent_at` only
    after success, a `running` flag prevents overlap, and Resend gets an idempotency key.
14. **[Medium] Why `MVC_DATABASE_URL` instead of `POSTGRESQL_URL`?** A Windows variable
    `POSTGRESQL_URL` pointed at the DDD database, and dotenv does not override existing variables.
15. **[Medium] Why are `migrations/` and `src/db/` separate?** CLI build time files (`.cjs`) vs
    the runtime connection (ES module).
16. **[Medium] What does `todoResponse` hide?** `reminder_email`; only 11 public fields leave the server.
17. **[Medium] How does Google login avoid account takeover?** It links an existing password
    account only if the email is Gmail or a Workspace domain.
18. **[Hard] Walk through two parallel complete requests.** Transaction 1 locks the row with
    `FOR UPDATE` and commits; transaction 2 waits, then sees it completed, rolls back, 400.
19. **[Hard] What happens when a user is deleted?** `ON DELETE CASCADE` removes their todos, and
    their still valid token gets 401 "This account no longer exists".
20. **[Hard] How would you scale this to 100,000 users?** Pagination, rate limiting, several
    stateless API instances behind a load balancer, RDS with a connection pool or RDS Proxy, a
    separate reminder worker, and Redis cache for hot lists.
21. **[Hard] What does Sequelize send for `Todo.destroy({ where: { id, owner_uid } })`?**
    `DELETE FROM "todos" WHERE "id" = '...' AND "owner_uid" = '...'`, and returns the row count.
22. **[Hard] Why does `Todo.create` use `$1` but `findOne` shows quoted values in the log?**
    Inserts use bound parameters; selects embed values that Sequelize escapes. Both are safe.
23. **[Hard] How would you make the reminder job safe with two servers?** Run it in one worker,
    or select with `FOR UPDATE SKIP LOCKED` inside a transaction.
24. **[Hard] What would you test first?** `todoModel.js` rules (no database), then routes with
    Supertest against a test database created by migrations.
25. **[Hard] MVC or DDD for a new job project?** MVC with a service layer for a small CRUD app;
    DDD when rules and adapters grow.

> **Roman Urdu Tip:** Har jawab mein aik file ka naam lo: `requireAuth.js`, `todoController.js`,
> `userModel.js`, `reminderJob.js`, `migrations/`. File ka naam lena dikhata hai kaam tumhara hai.

---

## A12. MVC practice tasks and JD gap upgrades inside MVC

Do these on a practice branch. Until done, they are **DO NOT CLAIM**.

### A12.1 Practice tasks

| # | Task | Files | Expected result |
|---|---|---|---|
| 1 | Rate limit `/auth/login` | `server.js` | 6th fast attempt returns 429 |
| 2 | Cursor pagination on `GET /todos` | `todoController.js` | `{ items, nextCursor }` |
| 3 | Title `.trim()` in the Zod schema | `todoViews.js` | `"   ab   "` returns 422 like `"ab"` |
| 4 | Split `src/app.js` from `server.js` | `server.js`, new `src/app.js` | Supertest can import the app |
| 5 | Service + repository refactor | new `src/services/`, `src/repositories/` | Controllers are 1 to 3 lines |
| 6 | `reminder_attempts` column (new migration) | new migration, `reminderJob.js` | Stops after 5 failures |
| 7 | `PATCH /todos/:id` to edit title and priority | `todoController.js`, `todoViews.js` | Partial update with validation |
| 8 | `helmet()` | `server.js` | Security headers present |

> **Roman Urdu Tip:** In mein se 2 ya 3 interview se pehle karo (rate limit, title trim,
> pagination). Phir sach mein keh sakte ho "maine add kiya".

### A12.2 Tests inside MVC (gap: not committed)

```powershell
cd backend\MVC
npm install -D jest supertest
```

`package.json`: `"test": "node --experimental-vm-modules node_modules/jest/bin/jest.js"`.

```js
// backend/MVC/test/todoModel.test.js
import { createTodoObject, markCompleted, InvalidTitleError, InvalidReminderError, TodoAlreadyCompletedError }
  from '../src/models/todoModel.js';

const base = { ownerUid: '00000000-0000-4000-8000-000000000001', ownerEmail: 'sara@example.com' };

test('trims title and uppercases priority', () => {
  const todo = createTodoObject({ ...base, title: '  Learn MVC  ', priority: 'high' });
  expect(todo.title).toBe('Learn MVC');
  expect(todo.priority).toBe('HIGH');
});
test('short title is rejected', () => {
  expect(() => createTodoObject({ ...base, title: 'ab' })).toThrow(InvalidTitleError);
});
test('reminder needs a due date', () => {
  expect(() => createTodoObject({ ...base, title: 'Task', reminderOption: '1_DAY' })).toThrow(InvalidReminderError);
});
test('complete once, without mutating', () => {
  const todo = createTodoObject({ ...base, title: 'Write tests' });
  const done = markCompleted(todo);
  expect(todo.is_completed).toBe(false);
  expect(() => markCompleted(done)).toThrow(TodoAlreadyCompletedError);
});
```

> **Roman Urdu Tip:** Model tests ko database nahi chahiye, isliye pehle yahi likho. Chaar test
> chal gaye to interview mein "maine unit tests likhe" sach ho jayega.

### A12.3 TypeScript inside MVC (gap: Not used)

Start with `src/models/todoModel.js` (no Express, no Sequelize):

```ts
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH';
export type ReminderOption = 'NONE' | '1_MINUTE' | '1_HOUR' | '1_DAY' | '3_DAYS' | 'CUSTOM';
export interface NewTodoInput {
  title: string; priority?: string; ownerUid: string; ownerEmail: string;
  dueAt?: string | null; reminderOption?: string; customReminderAt?: string | null;
}
export function createTodoObject(input: NewTodoInput): TodoRow { /* same logic */ }
```

`npm install -D typescript tsx @types/node @types/express`, `tsconfig.json` with
`"module": "NodeNext"`, `"strict": true`, `"allowJs": true`, `"noEmit": true`; run
`"dev": "tsx watch server.js"` and check with `npx tsc`. Sequelize models can be typed later
with `InferAttributes`/`InferCreationAttributes`.

> **Roman Urdu Tip:** TypeScript dheere dheere: `allowJs` se purani files chalti rahengi, tum
> aik aik file badlo. Pehli file woh lo jis mein framework na ho.

### A12.4 Docker, CI and AWS for MVC (gap: Not used)

```dockerfile
# backend/MVC/Dockerfile (proposed)
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY server.js sequelize.config.cjs .sequelizerc ./
COPY migrations ./migrations
COPY src ./src
ENV MVC_HOST=0.0.0.0
EXPOSE 8001
CMD ["sh", "-c", "npx sequelize-cli db:migrate && node server.js"]
```

`sequelize-cli` is a devDependency, so for this image either move it to `dependencies` or run
migrations as a separate CI step. Secrets come from environment variables at runtime, never
copied into the image. AWS plan: ECS or EC2 for the API, **RDS PostgreSQL** for
`MVC_DATABASE_URL`, Secrets Manager for `AUTH_TOKEN_SECRET` and API keys, S3 + CloudFront for the
frontend with `VITE_API_URL` set to the API URL. **DO NOT CLAIM** until done.

> **Roman Urdu Tip:** Deployment mein migration ka step mat bhoolo: naya code chalne se pehle
> `db:migrate`. Yeh baat batane se lagta hai tumne asal deployment socha hai.

---

## A13. MVC vs DDD: the same feature built both ways

**Feature: complete a todo.**

| Step | MVC (`backend/MVC`) | DDD (`backend/DDD`) |
|---|---|---|
| Auth | `router.use(requireAuth)` | `router.use(currentUser(authService))` |
| Workflow | in the route handler | `TodoService.complete()` |
| Rule | `markCompleted()` function | `TodoItem.complete()` method |
| Database | Sequelize `findOne({ lock })` + `row.update()` in `sequelize.transaction()` | `repository.getById()` + `repository.save()` (raw SQL, Mongo or Firestore) |
| Race safety | transaction + `FOR UPDATE` | read then upsert (no lock) |
| Files touched | `todoController.js`, `todoModel.js`, `Todo.js`, `todoViews.js` | router, controller, service, entity, repository, dto |

**When MVC wins:** small CRUD app, one database, simple rules, fast delivery.
**When DDD wins:** complex rules, several databases or adapters, long life, many developers.

> **Roman Urdu Tip:** "MVC ya DDD?" ka best jawab: "depend karta hai", phir wajah: size, rules
> ki complexity, team. Aur dilchasp baat: race condition ka hal mere MVC mein DDD se behtar hai.

---

## A14. 8 MVC trick questions

**1. [Medium]** `POST /todos` with `{ "title": "   ab   " }` and a valid token. Status?
A) 422  B) **400**  C) 201  D) 500
**B.** Zod sees 8 characters; `validateTitle()` trims to `ab` and throws, mapped to 400.

**2. [Medium]** User B sends `DELETE /todos/<A's todo id>` with B's token.
A) 204  B) 403  C) **404**  D) 401
**C.** `Todo.destroy({ where: { id, owner_uid: B } })` deletes 0 rows, so 404.

**3. [Medium]** `GET /todos/abc` (not a UUID) with a valid token.
A) 500 database error  B) **404**  C) 422  D) 400
**B.** `assertValidId()` returns 404 before PostgreSQL sees the value.

**4. [Hard]** Two parallel `PATCH /todos/:id/complete` for the same open todo.
A) Both 200  B) **One 200, one 400**  C) Both 400  D) Deadlock error
**B.** `FOR UPDATE` serializes them; the second sees it completed.

**5. [Medium]** Signup with a 101 character `display_name`.
A) **422**  B) 201 truncated  C) 500  D) 400
**A.** Zod `.max(100)` matches the `VARCHAR(100)` column. Before I added it, PostgreSQL rejected
the value and the API returned 500: a bug found by testing.

**6. [Medium]** A Windows variable `POSTGRESQL_URL` exists and `.env` has `MVC_DATABASE_URL`.
Which database does MVC use?
A) The Windows one  B) **The `.env` one (`MVC_DATABASE_URL`)**  C) Crashes  D) Both
**B.** Different names; that is why the rename was made.

**7. [Medium]** A token signed with the DDD backend's secret is sent to MVC.
A) 200  B) **401**  C) 404  D) 500
**B.** `jwt.verify` fails with a different secret (tested).

**8. [Hard]** A user is deleted from `users`. What happens to their todos and their token?
A) Todos stay, token works  B) **Todos deleted by CASCADE, token gets 401**  C) Delete fails  D) Token works until expiry
**B.** FK `ON DELETE CASCADE`, and `findUserForToken()` cannot find the user.

> **Roman Urdu Tip:** MVC tricks mein chaar cheezein check karo: Zod pehle ya model? owner filter
> hai? database ka constraint ya lock kya karega? environment variable kahan se aa rahi hai?

---

## A15. MVC one page cheat sheet

1. `backend/MVC`: Express 5 + PostgreSQL (Sequelize), port 8001, used by the React frontend.
2. Model: `User.js`, `Todo.js` (Sequelize), `todoModel.js` (title, priority, reminder rules), `userModel.js` (accounts).
3. View: `todoViews.js`, `authViews.js` (Zod, `todoResponse`, `authResponse`), `httpError.js` (`HttpError`, `parseBody` 422).
4. Controller: `todoController.js` (5 routes), `authController.js` (signup, login, google, github).
5. `server.js`: CORS (frontend origins), JSON, `/auth`, `/todos`, error handler, `connectDatabase()`, reminder job.
6. `requireAuth`: Bearer JWT, user must exist, `req.user`; every todo query filters by `owner_uid`.
7. JWT HS256: `sub`, `email`, `iat`, `exp`. Passwords: async PBKDF2 `salt:hash`.
8. Tables: `users` (UNIQUE email, partial unique provider ids), `todos` (FK CASCADE, 5 CHECKs, 2 indexes).
9. Migrations in `migrations/`, CLI config `sequelize.config.cjs`; runtime pool `src/db/sequelize.js`.
10. Complete = transaction + `FOR UPDATE`: parallel requests give 200 and 400.
11. Delete = one `DELETE ... WHERE id AND owner_uid`; 0 rows means 404.
12. Non UUID id returns 404 before querying.
13. Reminder job: select due, send with Resend + idempotency key, then set `reminder_sent_at`.
14. Real SQL is commented above every Sequelize call; `LOG_SQL=true` prints it live.
15. `MVC_DATABASE_URL` avoids the Windows `POSTGRESQL_URL` collision.
16. Status codes: 201, 204, 400 rule, 401 auth, 404 missing or not yours, 422 shape.
17. Postman: 14 requests, Signup saves the token.
18. Open issues: rate limit, pagination, committed tests, service layer, reminder retry limit.
19. **Not used:** TypeScript, committed tests, helmet, rate limiting, pagination, refresh tokens, Docker, AWS.
20. MVC vs DDD: MVC for small CRUD; DDD for complex rules and several databases.

> **Roman Urdu Tip:** Interview se aik ghanta pehle yeh 20 lines do dafa parho, phir Section 10
> aik dafa. MVC pehle, DDD baad mein: yahi tumhari priority hai.

---

# PART B: WHOLE PROJECT (FRONTEND, DDD BACKEND, WEAK AREAS)

Part B covers the full project: the React frontend (which now runs on the MVC backend), the DDD
comparison backend, and the general topics (async JavaScript, React, Redux, SQL, DSA,
TypeScript, AWS, backend concepts). Many Part B examples use DDD files; the current MVC
equivalent of every backend topic is in Part A, and Part A is the source of truth for MVC.

> **Roman Urdu Tip:** Part A tumhara main hathiyar hai, Part B us ke aas paas ka ilm. Agar
> interviewer DDD ya frontend poochay to Part B, warna MVC se hi jawab do.

---

# 1. PROJECT SNAPSHOT

## 1.1 What the project does

**TodoFlow** is a task manager web app.

* Users sign up and log in with **email and password**, **Google** or **GitHub**.
* Each user creates todos with a **title**, **priority** (LOW, MEDIUM, HIGH), an optional
  **due date**, and an optional **email reminder** (1 minute, 1 hour, 1 day, 3 days before,
  or a custom time).
* Users can **search**, **filter** (All, Open, Done), **sort** (Smart, Newest, Oldest),
  **complete** and **delete** todos.
* A background **scheduler** sends reminder emails through **Resend**.
* The same backend can run on **PostgreSQL**, **MongoDB** or **Firestore**, chosen by one
  environment variable, `DATABASE`.
* The **main backend** (`backend/MVC`, port 8001) uses the classic MVC pattern with
  PostgreSQL + Sequelize, and the frontend runs on it (Part A). The DDD backend (port 8000)
  implements the same API with layers and three databases, for comparison.

Users: individual people managing personal tasks. There are no roles (no admin).

> **Roman Urdu Tip:** Project ko aik line mein yaad rakho: "React + Redux frontend, Express
> backend DDD style mein, teen databases support, JWT auth, Google/GitHub login, aur email
> reminders." Yehi tumhara 5 second answer hai.

## 1.2 Tech stack

| Layer | Technology | Proof (file) |
|---|---|---|
| Frontend framework | React 18 | `frontend/package.json` |
| Build tool, dev server | Vite 5 | `frontend/vite.config.js` |
| State management | Redux Toolkit 2, React Redux 9 | `frontend/src/app/store.js` |
| HTTP client | Axios | `frontend/src/api/client.js` |
| Styling | Tailwind CSS 3, PostCSS, Autoprefixer | `frontend/tailwind.config.js`, `frontend/postcss.config.js` |
| Icons | lucide-react | `frontend/src/components/TodoItem.jsx` |
| Linting | ESLint 10 with react-hooks plugin | `frontend/eslint.config.js` |
| Backend runtime | Node.js 20+, ES modules | `backend/DDD/package.json` (`"type": "module"`) |
| Web framework | Express 5 | `backend/DDD/src/app.js` |
| Validation | Zod 4 | `backend/DDD/src/presentation/schemas.js` |
| Auth tokens | jsonwebtoken (HS256 JWT) | `backend/DDD/src/infrastructure/security.js` |
| Password hashing | Node `crypto` PBKDF2 SHA256 | `backend/DDD/src/infrastructure/security.js` |
| Google login | google-auth-library | `backend/DDD/src/infrastructure/security.js`, `verifyGoogleCredential()` |
| GitHub login | OAuth code exchange with `fetch` | `backend/DDD/src/infrastructure/githubOAuth.js` |
| SQL database | PostgreSQL via `pg` (raw SQL, no ORM) | `backend/DDD/src/infrastructure/postgresql/` |
| NoSQL databases | MongoDB driver, Firestore REST | `backend/DDD/src/infrastructure/mongodb/`, `.../firestore/` |
| Email | Resend SDK | `backend/DDD/src/infrastructure/resendEmailSender.js` |
| MVC backend database (main) | PostgreSQL via the Sequelize ORM, with migrations | `backend/MVC/src/db/sequelize.js`, `backend/MVC/migrations/` |
| API testing | Postman collections | `postman/ddd-api.postman_collection.json` |

**Not used in this project:** TypeScript, React Router, Docker, AWS, CI/CD, committed
automated tests (Jest, Supertest), helmet, rate limiting. (Sequelize **is** used, in the MVC
backend; the DDD backend uses raw SQL.)

> **Roman Urdu Tip:** Jab interviewer poochay "stack kya hai", to layer by layer bolo:
> frontend, state, API, backend, database, auth, email. Organized jawab confident lagta hai.

## 1.3 Folder structure in simple words

```text
Cloudpacer-Internship/
|-- frontend/                 React app (what the user sees)
|   |-- src/main.jsx          Starts React, wraps App in Redux Provider
|   |-- src/App.jsx           Shows AuthForm, GitHubCallback or TodoDashboard
|   |-- src/app/store.js      Redux store with 3 slices: auth, todos, taskView
|   |-- src/api/              Axios client + authApi + todoApi (only HTTP calls)
|   |-- src/features/         Redux slices, thunks, selectors, session helpers
|   |-- src/components/       UI components (forms, list, items, modal, toast)
|   `-- src/hooks/            Custom hook useKeyboardShortcuts
|-- backend/
|   |-- DDD/                  Comparison Express API (port 8000), layered architecture
|   |   |-- server.js         Entry: load settings, start server and scheduler
|   |   `-- src/
|   |       |-- app.js        Composition root: wires everything together
|   |       |-- config.js     Reads and validates .env
|   |       |-- logging.js    Bilingual request logs
|   |       |-- domain/       Business rules (TodoItem, TaskTitle, ReminderSettings)
|   |       |-- application/  Use cases (TodoService, AuthService, ReminderService)
|   |       |-- infrastructure/ Databases, JWT, hashing, Google, GitHub, Resend
|   |       `-- presentation/ Routers, controllers, middleware, Zod schemas
|   `-- MVC/                  Main API used by the frontend (port 8001), PostgreSQL + Sequelize
|       |-- server.js
|       `-- src/ controllers/ models/ views/ db/
|-- docs/                     Guides (architecture, Google, GitHub, reminders, testing)
`-- postman/                  Postman collections for both APIs
```

> **Roman Urdu Tip:** DDD folder ko "pyaz" (onion) ki tarah socho. Beech mein `domain`
> (business rules), us ke bahar `application` (workflow), sab se bahar `infrastructure`
> aur `presentation`. Andar wali layer bahar wali ko nahi jaanti.

## 1.4 How to run it

```powershell
cd backend\DDD
npm install
npm run dev
```

```powershell
cd frontend
npm ci
npm run dev
```

Open `http://127.0.0.1:5173`. The frontend uses the **MVC API** on `http://127.0.0.1:8001`
(`backend\MVC`, `npm run dev`; setup in A2). To try the DDD API instead, run it on port 8000
with `$env:DATABASE = "postgresql"` (or `mongodb`, `firestore`) and set
`VITE_API_URL=http://127.0.0.1:8000` in `frontend/.env`.

> **Roman Urdu Tip:** Do terminals chahiye: aik backend, aik frontend. `npm run dev`
> backend mein `node --watch` chalata hai, yani file save karo to server khud restart.

## 1.5 Main data flow: "Add task" click to database and back

This trace shows the **DDD** backend. The same click on the **MVC** backend (the one the
frontend uses now) is traced in A3.

```text
[1] AddTodoForm.jsx  handleSubmit()          validates title, builds JSON body
[2] TodoDashboard.jsx handleAdd()            dispatch(createTodo(newTodo)).unwrap()
[3] todosSlice.js    createTodo thunk        calls todoApi.create(todoData)
[4] todoApi.js       create()                apiClient.post('/todos', data)
[5] client.js        request interceptor     adds "Authorization: Bearer <token>"
        |
        |  HTTP POST http://127.0.0.1:8000/todos
        v
[6] app.js           cors -> express.json -> requestLogger -> /todos router
[7] routers/todos.js router.use(currentUser(authService))
[8] currentUser.js   authService.authenticate(token) -> repository.authenticate()
                     security.readToken() checks signature, expiry, database claim
[9] todoController.js create()               parseBody(CreateTodoRequest, req.body)
[10] todoService.js  create()                TodoItem.create(...) applies rules
[11] domain/todo.js  TaskTitle, toPriority(), ReminderSettings.create()
[12] postgresql/todoRepository.js save()     INSERT ... ON CONFLICT (id) DO UPDATE
[13] dto.js          todoOutput(todo)        entity -> snake_case JSON
[14] controller      res.status(201).json(todo)
        |
        v
[15] todosSlice.js   createTodo.fulfilled    state.items.push(action.payload)
[16] todosSelectors.js selectVisibleTodos    filter + search + sort (memoized)
[17] TodoListPanel.jsx / TodoItem.jsx        React re-renders the new row
[18] TodoDashboard.jsx toast.success('Task added.')
```

If anything fails, the backend `errorHandler` returns `{ "detail": "message" }` with a
status code, the thunk calls `rejectWithValue(...)`, `.unwrap()` throws, and
`AddTodoForm` shows the message in `errors.submit`.

> **Roman Urdu Tip:** Yeh 18 steps interview ka sona hain. Agar tum click se database tak
> aur wapas screen tak flow bata do, interviewer samajh jaata hai ke project tumne khud
> samjha hai, sirf copy nahi kiya.

---

# 2. MY PITCH

**Lead with the MVC pitch in A5.** Use the pitches below only when the interviewer asks about
the whole project, the frontend, or the DDD backend.

## 2.1 Thirty second pitch

"I built TodoFlow, a full stack task manager. The frontend is React with Redux Toolkit and
Tailwind. The backend is a Node.js and Express API designed with Domain Driven Design, so
business rules live in a domain layer and the database sits behind repository interfaces.
Because of that, the same API runs on PostgreSQL, MongoDB or Firestore by changing one
environment variable. It has JWT authentication, Google and GitHub login, and a background
scheduler that sends reminder emails. My main backend is the MVC version on PostgreSQL and
Sequelize, which the frontend uses; this DDD version shows the layered alternative."

> **Roman Urdu Tip:** 30 second pitch mein teen cheezein: kya banaya, kaise banaya (stack),
> aur kya khaas hai (3 databases, DDD, reminders). Ruk ruk ke, smile ke sath bolo.

## 2.2 Two minute pitch

"TodoFlow lets users manage tasks with priorities, due dates and email reminders.

On the frontend I used React 18 with Vite. Global data like the logged in user and the
todo list lives in Redux Toolkit, in three slices: `auth`, `todos` and `taskView`. API
calls are async thunks made with `createAsyncThunk`, and filtering and sorting happen in
memoized selectors made with `createSelector`, so I never store derived data. Form input
stays in local `useState` because only the form needs it.

The backend is Express 5 organized in four layers. The **domain** layer has entities like
`TodoItem` and value objects like `TaskTitle` that enforce rules, for example a title
must be 3 to 120 characters and a task cannot be completed twice. The **application**
layer has services like `TodoService` that run a use case. The **infrastructure** layer
has repository classes for PostgreSQL, MongoDB and Firestore that all implement the same
`TodoRepository` contract. The **presentation** layer has thin Express routers,
controllers, Zod validation and an auth middleware.

Security: passwords are hashed with PBKDF2 and a random salt, tokens are HS256 JWTs that
also carry the database name, so a token from one database is rejected by another. Google
tokens are verified on the server, and GitHub uses a server side code exchange with a
random `state` value against CSRF.

A reminder scheduler runs every few seconds, finds due reminders in the database and
sends them through Resend with an idempotency key so retries do not send duplicates.

I first built the backend in FastAPI and recently rewrote it in Express while keeping the
same API, so the React app did not change at all. If I continued, I would add TypeScript,
tests, pagination and rate limiting, and deploy it on AWS."

> **Roman Urdu Tip:** 2 minute pitch ka aakhri jumla hamesha "agla qadam" ho (TypeScript,
> tests, AWS). Is se interviewer ko lagta hai tum apni kamzoriyan jaante ho aur seekh rahe ho.

## 2.3 STAR stories

### STAR 1: Hardest bug: expired sessions left the UI broken

* **Situation:** Commit `2d90855` ("Fix ModuleNotFoundError for dotenv and improve expired
  token handling"). When a JWT expired, API calls failed but the app still looked logged in.
* **Task:** Make the app detect an expired session everywhere and log the user out cleanly.
* **Action:**
  * Backend: `security.js` `readToken()` catches `jwt.TokenExpiredError` and throws
    `ValidationException('Session expired. Please log in again.')`. `currentUser.js` turns
    it into HTTP 401.
  * Frontend: `client.js` adds a response interceptor. On status 401 it calls
    `unauthorizedHandler`, which `main.jsx` sets to `store.dispatch(expireSession())`.
  * `authSlice.js` `expireSession()` clears the in memory token and dispatches
    `sessionExpired`, and `todosSlice.js` resets todos on `sessionExpired` so private data
    disappears.
* **Result:** One central place handles every 401. Private todos are cleared on expiry.
  *Add your own detail here, for example how you found the bug.*

> **Roman Urdu Tip:** "Hardest bug" ka jawab hamesha structure mein do: problem kya thi,
> root cause kya tha, fix kahan kiya (backend aur frontend dono), aur ab dobara kyun nahi hoga.

### STAR 2: Design decision: one switch for three databases

* **Situation:** Commits `1df3dc4` ("Add MongoDB and PostgreSQL support") and `49e4f15`
  ("Restructure DDD backend and add database-specific auth").
* **Task:** Support PostgreSQL, MongoDB and Firestore without copying business logic three times.
* **Action:**
  * Defined contracts `TodoRepository` and `AuthRepository` in `domain/todo.js` and
    `domain/auth.js`.
  * Wrote one adapter per database, for example `PostgreSQLTodoRepository`,
    `MongoTodoRepository`, `FirestoreTodoRepository`.
  * `repositoryFactory.js` `createRepositories()` reads `settings.selectedDatabase` and
    returns a matching pair, so todos and users can never come from different databases.
  * `security.js` `createToken()` puts `database` in the JWT, and `readToken()` rejects a
    token from another database.
* **Result:** `TodoService` and `AuthService` have zero database code. Switching database
  is one environment variable. *Add your own number, for example "about N lines per adapter".*

> **Roman Urdu Tip:** Design decision story mein "trade off" zaroor bolo: zyada files aur
> layers bani, lekin database badalna aasaan ho gaya. Sirf faida batana adhoora jawab hai.

### STAR 3: Security fix: from custom tokens to standard JWT and safe social login

* **Situation:** Commit `bdda24d` ("Replace custom auth tokens with standard JWT"), later
  `9ccff2c` (Google login) and `e0111d4` (GitHub login).
* **Task:** Use standard, verifiable tokens and add social login without account takeover.
* **Action:**
  * HS256 JWT with `sub`, `email`, `database`, `iat`, `exp` claims (`createToken()`).
  * Passwords hashed with PBKDF2, 120,000 iterations, random 16 byte salt, compared with
    `timingSafeEqual` (`hashPassword()`, `passwordMatches()`).
  * Google: the server verifies the ID token signature and audience
    (`verifyGoogleCredential()`), and `GoogleAccountPolicy.shouldLink()` only auto links an
    existing password account when Google really owns the email (Gmail or Workspace).
  * GitHub: `githubOAuth.js` (frontend) creates a random `state` against login CSRF; the
    backend `GitHubOAuthClient.verifyCode()` exchanges the code server side and only
    accepts a **verified** email.
* **Result:** Tokens follow a standard, and a non Google email cannot hijack a password
  account. *Add your own result if you tested an attack case.*

> **Roman Urdu Tip:** Security story mein "attack ka naam" lo: CSRF, account takeover,
> timing attack. Phir batao code ki kaunsi line us attack ko rokti hai. Yeh bohat strong lagta hai.

---

# 3. JOB SKILL MAPPING TABLE

Level key: **Strong** (clearly in my code), **Partial** (related work, not the exact thing),
**Not used** (not in this project).

## 3.1 Responsibilities (all 10)

| # | JD responsibility | Where my project proves it | Level | What I can honestly say |
|---|---|---|---|---|
| 1 | Build scalable web apps on MERN with TypeScript | React `frontend/src`, Express `backend/DDD/src`, MongoDB adapter `backend/DDD/src/infrastructure/mongodb/` | Partial | "I built a React + Express + MongoDB/PostgreSQL app. It is JavaScript, not TypeScript yet." **DO NOT CLAIM** TypeScript work. |
| 2 | REST APIs with Node, Express, PostgreSQL, Sequelize | MVC: `backend/MVC/src/controllers/todoController.js`; DDD: `backend/DDD/src/presentation/routers/`, `backend/DDD/src/infrastructure/postgresql/todoRepository.js` | Strong (new) | "I built REST APIs in Express in MVC and DDD styles. The MVC one uses PostgreSQL through Sequelize models, migrations and a transaction with a row lock; the DDD one uses raw parameterized SQL with `pg`." |
| 3 | Work with designers, PMs, developers | `docs/` guides, `frontend/README.md` | Partial | "I wrote documentation so others can run and understand it. I could not confirm team collaboration from the code." |
| 4 | Maintain AWS deployments | none | Not used | "I have not deployed this on AWS. Here is my plan: S3 + CloudFront, ECS or EC2, RDS." **DO NOT CLAIM** AWS experience. |
| 5 | Clean, documented code | What/When/How comments, `backend/DDD/ARCHITECTURE.md`, ESLint `frontend/eslint.config.js` | Strong | "I follow layer rules written in ARCHITECTURE.md and lint the frontend." |
| 6 | Review code, enforce standards | ESLint rules, layer placement rules | Partial | "I enforce standards with ESLint and documented layer rules. No team review history in the repo." |
| 7 | Troubleshoot, optimize front and back end | memoized selectors `todosSelectors.js`, per item loading `completingIds`, indexes in `postgresql/schema.js` | Partial | "I used memoized selectors and database indexes. I have not done load testing." |
| 8 | Shape architecture, move to microservices | DDD layers, ports and adapters, `repositoryFactory.js` | Partial | "My monolith has clean boundaries (auth, todos, reminders) that could become services." **DO NOT CLAIM** microservices experience. |
| 9 | Keep learning | FastAPI to Express rewrite, 3 databases, OAuth | Strong | "I rewrote the backend from FastAPI to Express to learn Node." |
| 10 | Git workflows and agile | 59 commits, branches `main` and `feature/node-express-backend` | Partial | "I use feature branches and small commits. I could not confirm sprints or stand ups from the repo." |

> **Roman Urdu Tip:** Har responsibility ke sath aik file ka naam yaad rakho. Interviewer "proof" maangta hai, sirf "haan maine kiya" kaafi nahi.

## 3.2 Required skills (all 8)

| # | Skill | Where my project proves it | Level | What I can honestly say |
|---|---|---|---|---|
| 1 | Node.js and Express | MVC first: `backend/MVC/server.js`, `backend/MVC/src/controllers/`; then `backend/DDD/src/app.js`, `backend/DDD/src/presentation/middleware/` | Strong (new) | "Two Express 5 APIs: the main MVC one with JWT auth middleware, Zod validation, a central error handler, Sequelize and a reminder job, and a DDD one with layers and three databases." |
| 2 | ReactJS | `frontend/src/components/`, hooks, Redux Toolkit | Strong | "React 18 with Redux Toolkit, thunks, memoized selectors and a custom hook." |
| 3 | TypeScript | none | Not used | **DO NOT CLAIM.** "I have not used TypeScript here. I know the basics and my plan is to convert the domain layer first." |
| 4 | PostgreSQL with Sequelize | MVC: `backend/MVC/src/models/Todo.js`, `backend/MVC/src/models/User.js`, `backend/MVC/migrations/`, transaction in `todoController.js`; DDD: raw SQL in `backend/DDD/src/infrastructure/postgresql/` | Strong (new) | "My main backend uses Sequelize models with associations, migrations, constraints, indexes and a transaction with `FOR UPDATE`. Added recently on a learning branch, so not production experience." |
| 5 | AWS | none | Not used | **DO NOT CLAIM.** Give the deployment plan in Section 4h. |
| 6 | RESTful API design | 7 MVC endpoints (A7) and 9 DDD endpoints (Section 4e), status codes 201/204/400/401/404/422 | Strong | "Resource URLs, correct status codes, one error shape `{ detail }` in both APIs." |
| 7 | Git and collaboration | git history, branches | Partial | "Feature branches and descriptive commits. Code reviews with others: could not confirm." |
| 8 | Microservices familiarity | layer boundaries, ports | Partial | "I understand the concepts and how I would split my app. Not used in this project." |

> **Roman Urdu Tip:** Table yaad mat karo, bas do bare "Not used" yaad rakho: TypeScript aur
> AWS. Sequelize ab MVC mein use hota hai, lekin naya hai, isliye production ka daawa mat karo. In teeno ke liye Section 11 ka "honest answer" ratta nahi, samajh ke bolna.

---

# 4. DEEP DIVES

## 4a. JavaScript and TypeScript

### a) Where it appears

* `async/await` everywhere: thunks in `frontend/src/features/todos/todosSlice.js`, services
  in `backend/DDD/src/application/todoService.js`.
* Closures: `frontend/src/features/auth/authSession.js` (private `token` variable),
  `backend/DDD/src/presentation/middleware/currentUser.js` (`currentUser(authService)`
  returns a function that remembers `authService`).
* Private class fields `#`: `TodoService.#getTodoOrFail()` in `todoService.js`,
  `AuthSecurity.#derivePasswordHash()` in `security.js`.
* Event loop risk: `pbkdf2Sync` in `security.js` blocks the event loop.
* TypeScript: **Not used in this project.**

> **Roman Urdu Tip:** Async/await aur closures tumhare project mein har jagah hain: thunks, services, middleware. Kisi bhi aik file ko khol kar dikha sakte ho, yeh tumhara saboot hai.

### b) How it works in my code

```js
// frontend/src/features/auth/authSession.js
let token = null;                      // private to this module
export function saveSession(data) { token = data.token; }
export function readToken() { return token; }
```

`token` cannot be read from outside except through `readToken()`. That is a module level
closure, and it is why the token is not in `localStorage`.

```js
// backend/DDD/src/presentation/middleware/currentUser.js
export function currentUser(authService) {
  return async (req, _res, next) => { /* uses authService */ };
}
```

The inner function closes over `authService`. This is dependency injection with a closure.

> **Roman Urdu Tip:** Closure ko "yaad rakhne wala function" samjho. `currentUser(authService)` aik dafa banta hai aur har request par wahi `authService` yaad rakhta hai.

### c) Concept explained simply

* **Promise**: an object for a value that will exist later. States: pending, fulfilled, rejected.
* **async/await**: `async` makes a function always return a Promise. `await` pauses that
  function (not the whole program) until the Promise settles.
* **Event loop**: Node runs your JavaScript on one thread. Slow I/O (database, HTTP) is done
  in the background, and the callback is queued. The event loop picks queued work when the
  call stack is empty. Microtasks (Promise callbacks) run before macrotasks (`setTimeout`).
* **Closure**: a function remembers variables from the place it was created.
* **TypeScript**: JavaScript plus static types, checked at build time, removed at runtime.

> **Roman Urdu Tip:** Event loop ko restaurant ke aik waiter ki tarah socho. Waiter order
> leta hai (request), kitchen (database) ko deta hai aur agla order le leta hai. Agar waiter
> khud khana pakanay lag jaye (`pbkdf2Sync`), to baqi sab customers wait karte hain.

### d) Interview questions

1. **[Basic] What does an `async` function return?**
   It always returns a Promise. If you `return 5`, the caller gets `Promise<5>`.
   In my `todoApi.getAll()`, I `return response.data`, so the thunk receives a Promise that
   resolves to the todo array.

2. **[Basic] What is a closure? Give an example from your project.**
   A function that keeps access to variables from its outer scope after that scope finished.
   `currentUser(authService)` in `currentUser.js` returns middleware that still uses
   `authService` on every request. `authSession.js` keeps `token` private the same way.

3. **[Medium] Why is `pbkdf2Sync` a problem in an Express server?**
   It runs on the main thread, so while one login hashes a password (120,000 iterations),
   no other request is processed. The fix is the async `crypto.pbkdf2`, which runs in the
   libuv thread pool. In `security.js` I would change `#derivePasswordHash` to use
   `promisify(pbkdf2)` and make `hashPassword` and `passwordMatches` async.

4. **[Medium] Microtask vs macrotask: which runs first?**
   After the current code finishes, all microtasks (Promise `.then`, `await` continuation)
   run before the next macrotask (`setTimeout`, I/O callbacks). So
   `setTimeout(a, 0); Promise.resolve().then(b)` runs `b` first.

5. **[Hard] How would you add TypeScript to an existing JS Express project gradually?**
   Install `typescript`, `tsx` and type packages, add `tsconfig.json` with `allowJs: true`
   and `strict: true`, then rename files one by one, starting with pure code that has no
   framework (my `domain/todo.js`), then services, then Express handlers with
   `Request`/`Response` types. Run `tsc --noEmit` in CI so type errors block merges.

> **Roman Urdu Tip:** Har jawab mein pehle definition aik line mein, phir "mere project mein" bol kar file ka naam. Yeh do qadam wala formula har sawal par chalta hai.

### TypeScript: two real files converted (practice, not done in the project)

**File 1: `frontend/src/api/todoApi.js` as `todoApi.ts`**

```ts
import apiClient from './client';

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH';
export type ReminderOption = 'NONE' | '1_MINUTE' | '1_HOUR' | '1_DAY' | '3_DAYS' | 'CUSTOM';

// Matches todoOutput() in backend/DDD/src/application/dto.js
export interface Todo {
  id: string;
  title: string;
  priority: Priority;
  is_completed: boolean;
  created_at: string;
  completed_at: string | null;
  owner_uid: string;
  due_at: string | null;
  reminder_at: string | null;
  reminder_sent_at: string | null;
  reminder_option: ReminderOption;
}

export interface CreateTodoBody {
  title: string;
  priority?: Lowercase<Priority> | Priority;
  due_at?: string | null;
  reminder_option?: ReminderOption;
  custom_reminder_at?: string | null;
}

export const todoApi = {
  async getAll(): Promise<Todo[]> {
    const response = await apiClient.get<Todo[]>('/todos');
    return response.data;
  },
  async create(data: CreateTodoBody): Promise<Todo> {
    const response = await apiClient.post<Todo>('/todos', data);
    return response.data;
  },
  async complete(id: string): Promise<Todo> {
    const response = await apiClient.patch<Todo>(`/todos/${id}/complete`);
    return response.data;
  },
  async delete(id: string): Promise<true> {
    await apiClient.delete(`/todos/${id}`);
    return true;
  },
};
```

**File 2: `backend/DDD/src/domain/todo.js` (part) as `todo.ts`**

```ts
export const Priority = { LOW: 'LOW', MEDIUM: 'MEDIUM', HIGH: 'HIGH' } as const;
export type Priority = (typeof Priority)[keyof typeof Priority];

export class TaskTitle {
  readonly value: string;
  constructor(value: string) {
    const cleanTitle = (value ?? '').trim();
    if (cleanTitle.length < 3) throw new InvalidTaskTitleError('Title must have at least 3 characters.');
    if (cleanTitle.length > 120) throw new InvalidTaskTitleError('Title cannot exceed 120 characters.');
    this.value = cleanTitle;
  }
}

export interface TodoRepository {
  save(todo: TodoItem): Promise<void>;
  getById(todoId: string, ownerUid: string): Promise<TodoItem | null>;
  getByOwner(ownerUid: string): Promise<TodoItem[]>;
  getDueReminders(now: Date, limit: number): Promise<TodoItem[]>;
  delete(todoId: string, ownerUid: string): Promise<void>;
}
```

In TypeScript the repository becomes an `interface`, so `PostgreSQLTodoRepository implements
TodoRepository` is checked by the compiler instead of throwing `'Not implemented'` at runtime.

> **Roman Urdu Tip:** TypeScript ka sab se bara faida: galti run karne se pehle pakri jaati
> hai. Interview mein bolo "mere JS project mein `is_completed` ki spelling galat hoti to
> bug runtime par milta; TS mein compile time par mil jata."

### e) Common mistakes

* Forgetting `await`, so you get a Promise object instead of data.
* Using `forEach` with `async` callbacks (it does not wait). My `ReminderService.processDue()`
  correctly uses `for...of` with `await`.
* Blocking the event loop with sync crypto or big loops.
* Using `any` everywhere in TypeScript, which removes the safety.

> **Roman Urdu Tip:** Sab se aam galti: `await` bhool jana. Agar data `undefined` aaye ya `Promise {<pending>}` print ho, sab se pehle `await` check karo.

### f) Practice task

Change `AuthSecurity.#derivePasswordHash()` in `backend/DDD/src/infrastructure/security.js`
to use async `crypto.pbkdf2`. Update the callers in all three `authRepository.js` files to
`await` it. Expected: login still works and the event loop is not blocked.

> **Roman Urdu Tip:** Yeh task karne ke baad interview mein bol sakte ho: "maine apne project mein blocking hashing ko async banaya". Kiya hua kaam bolna sab se strong hota hai.

---

## 4b. React

### a) Where it appears

| Hook or feature | File | Why it is used |
|---|---|---|
| `useState` | `AuthForm.jsx`, `AddTodoForm.jsx`, `TodoDashboard.jsx` (`deleteTarget`), `GitHubCallback.jsx`, `Toast.jsx` | Local, temporary UI data |
| `useEffect` | `TodoDashboard.jsx` (fetch todos), `GoogleSignInButton.jsx` (load Google script), `GitHubCallback.jsx`, `ConfirmModal.jsx` (Escape key), `Toast.jsx`, `useKeyboardShortcuts.js` | Side effects: API calls, listeners, scripts |
| `useRef` | `GoogleSignInButton.jsx` (`buttonRef`, `onCredentialRef`), `GitHubCallback.jsx` (`started`), `ConfirmModal.jsx` (`cancelRef`) | DOM nodes and values that must not cause re-renders |
| `useSelector`, `useDispatch` | `App.jsx`, `TodoDashboard.jsx` | Read and update Redux |
| Custom hook | `hooks/useKeyboardShortcuts.js` | Reusable keyboard behavior |
| `useMemo`, `useCallback`, `React.memo` | none | **Not used in this project** (memoization is done by `createSelector`) |
| Routing | `App.jsx` checks `window.location.pathname` | **React Router: not used in this project** |

> **Roman Urdu Tip:** Har hook ka "kyun" yaad rakho: useState = badalta data, useEffect = side kaam, useRef = bina re-render ki yaad. Table se aik aik misaal yaad karo.

### b) How it works in my code

* **Conditional screens** in `App.jsx`: not logged in shows `AuthForm`; the GitHub callback
  path shows `GitHubCallback`; logged in shows `TodoDashboard`.
* **Props down, events up**: `TodoListPanel` passes `todo` to `TodoItem`; `TodoItem` calls
  `onComplete(todo.id)` and `onDelete` given by the parent.
* **Controlled forms**: `AddTodoForm` inputs use `value={title}` and
  `onChange={(event) => setTitle(event.target.value)}`.
* **Fetch on mount**:

```js
// frontend/src/components/TodoDashboard.jsx
useEffect(() => {
  if (fetchStatus === 'idle') {
    dispatch(fetchTodos());
  }
}, [dispatch, fetchStatus]);
```

The `fetchStatus === 'idle'` check prevents an infinite loop: after the first dispatch the
status becomes `loading`, then `succeeded`, so the effect runs again but does not dispatch.

* **StrictMode guard**: `main.jsx` uses `<React.StrictMode>`, which runs effects twice in
  development. `GitHubCallback.jsx` uses `started = useRef(false)` so the GitHub code is
  exchanged only once (a code can be used only one time).

> **Roman Urdu Tip:** React mein data upar se neeche (props) aur events neeche se upar (callbacks) jaate hain. `TodoItem` khud delete nahi karta, parent ko batata hai.

### c) Concepts explained simply

* **Component**: a function that returns UI. **Props**: inputs from the parent (read only).
  **State**: data the component owns; changing it re-renders the component.
* **Re-render**: React calls your component function again. Children re-render too, unless
  memoized.
* **useMemo** caches a computed value, **useCallback** caches a function, **React.memo**
  skips re-rendering a child when its props did not change.

> **Roman Urdu Tip:** Props = bahar se mila data (badal nahi sakte). State = apna data (badal sakte ho). State badle to component dobara chalta hai.

### Real re-render problem in my project and the fix

```jsx
// frontend/src/components/TodoDashboard.jsx (current)
<ConfirmModal
  open={Boolean(deleteTarget)}
  onCancel={() => setDeleteTarget(null)}   // new function on every render
  ...
/>
```

```js
// frontend/src/components/ui/ConfirmModal.jsx
useEffect(() => {
  if (!open) return undefined;
  cancelRef.current?.focus();
  ...
}, [open, isLoading, onCancel]);           // onCancel changes every render
```

While the modal is open, any re-render of `TodoDashboard` (for example a toast or a Redux
change) creates a new `onCancel`, so the effect removes and re-adds the listener and moves
focus back to the Cancel button. Fix:

```jsx
const closeDeleteModal = useCallback(() => setDeleteTarget(null), []);
<ConfirmModal onCancel={closeDeleteModal} ... />
```

Another candidate: `TodoItem` receives `onDelete={() => onDelete(todo)}` (new function each
render). If the list became large, wrap `TodoItem` in `React.memo` and pass stable handlers.
For a small list this is **not needed**; measure first with React DevTools Profiler.

> **Roman Urdu Tip:** Har render par naya arrow function banta hai, chahe code same ho. Isliye `useCallback` function ki "pehchaan" same rakhta hai. Yeh real bug interview mein khud batao.

### Custom hooks I could extract

1. `useTodos()`: move the 11 `useSelector` calls and the fetch effect out of `TodoDashboard`.
2. `useAuthActions()`: move `runAuthAction`, `login`, `signup`, `googleLogin`, `githubLogin`
   out of `App.jsx`.
3. `useReminderPreview(dueAt, option, customAt)`: move `getReminderDate` and preview
   validation out of `AddTodoForm`.

> **Roman Urdu Tip:** Re-render ka simple rule: state ya props badle to component dobara
> chalta hai. `useCallback` function ko "yaad" rakhta hai taa-ke child ko lagay ke prop
> nahi badla. Lekin har jagah memo lagana bhi galti hai: pehle problem dekho, phir fix.

### d) Interview questions

1. **[Basic] Why does `AddTodoForm` use `useState` and not Redux?**
   The form values are temporary and only that form uses them. Putting them in Redux adds
   actions and reducers for no benefit. Shared data, like the todo list and the user, is in
   Redux (`store.js`).

2. **[Basic] What is the `key` prop and what key do you use?**
   It lets React match list items between renders. I use `key={todo.id}` in
   `TodoListPanel.jsx`. Using the array index would break when items are sorted or deleted.

3. **[Medium] When does your `useEffect` in `TodoDashboard` run, and why no infinite loop?**
   It runs after the first render and whenever `dispatch` or `fetchStatus` changes. It only
   dispatches when `fetchStatus === 'idle'`. After dispatch the status moves to `loading`,
   so the next run does nothing.

4. **[Medium] Why does `GoogleSignInButton` store callbacks in refs?**
   The Google button should be initialized once per `clientId`. If `onCredential` were in
   the effect dependencies, every parent render would re-initialize Google. A ref holds the
   latest callback without re-running the effect (`onCredentialRef.current = onCredential`).

5. **[Hard] Your `ConfirmModal` effect depends on `onCancel`. What bug can this cause?**
   The parent passes a new arrow function each render, so the effect re-runs each render
   while the modal is open, re-adding the listener and refocusing Cancel. Fix with
   `useCallback` in `TodoDashboard`, or keep `onCancel` in a ref inside the modal.

> **Roman Urdu Tip:** React sawalon mein hamesha apna real component naam lo: `AddTodoForm`, `TodoDashboard`, `GoogleSignInButton`. Generic jawab se apna example 10 guna strong hai.

### e) Common mistakes

* Mutating state directly (`todos.push(x)` in a component). Redux Toolkit allows
  `state.items.push(...)` only inside `createSlice` reducers because of Immer.
* Missing effect cleanup (my effects all return a cleanup that removes listeners).
* Putting everything in Redux, or memoizing everything without measuring.

> **Roman Urdu Tip:** Redux reducer ke bahar `push` ya `sort` direct mat karo. Pehle copy banao (`[...todos]`), phir badlo. Immer sirf `createSlice` ke andar kaam karta hai.

### f) Practice task

Extract `useTodos()` from `TodoDashboard.jsx` into `frontend/src/hooks/useTodos.js` and use
`useCallback` for `onCancel`. Expected: the dashboard file gets shorter, behavior is the same.

> **Roman Urdu Tip:** Custom hook banane ka faida: component chhota, logic reusable. `useTodos()` banao to `TodoDashboard` sirf UI dikhayega, data ka kaam hook karega.

---

## 4c. Node.js and Express

### a) Where it appears

* App and middleware order: `backend/DDD/src/app.js` `createApp()`.
* Routers: `presentation/routers/auth.js`, `presentation/routers/todos.js`.
* Auth middleware: `presentation/middleware/currentUser.js`.
* Error handler: `presentation/middleware/errorHandler.js`.
* Validation: `presentation/schemas.js` `parseBody()` with Zod.
* JWT: `infrastructure/security.js` `createToken()`, `readToken()`.

> **Roman Urdu Tip:** Backend ki har ahem file ka naam aur kaam aik line mein bolna aana chahiye: `app.js` jorta hai, `currentUser.js` token check, `errorHandler.js` error ka jawab.

### b) How it works in my code

```js
// backend/DDD/src/app.js (order matters)
app.use(cors({ origin: settings.allowedOrigins, credentials: true }));
app.use(express.json());
app.use(requestLogger);
app.get('/', ...health...);
app.use('/auth', createAuthRouter(authService));
app.use('/todos', createTodoRouter({ todoService, authService }));
app.use(errorHandler);                     // last: 4 arguments
```

1. `cors` adds CORS headers and answers browser preflight `OPTIONS` requests.
2. `express.json()` parses the body into `req.body`. Bad JSON becomes an error with
   `type === 'entity.parse.failed'`, which `errorHandler` turns into 422.
3. `requestLogger` gives each request a label using `AsyncLocalStorage`.
4. `/todos` router runs `router.use(currentUser(authService))` first, so **every** todo
   route is protected.
5. Controllers `throw new HttpError(404, ...)`. Express 5 catches errors from async
   handlers and sends them to `errorHandler`.

**JWT flow:** login returns a token from `createToken(uid, email)` with claims `sub`, `email`,
`database`, expiry from `AUTH_TOKEN_EXPIRE_MINUTES`. The frontend keeps it in memory
(`authSession.js`) and `client.js` sends `Authorization: Bearer <token>`. `currentUser`
verifies it, checks the user still exists in the database (`repository.authenticate()`), and
sets `req.user`. The owner of a todo always comes from `req.user.uid`, never the body.

**Security headers:** `helmet` is **not used in this project**.
**CORS:** both backends allow only `CORS_ORIGINS` from `.env` (MVC: `server.js`, DDD: `app.js`).

> **Roman Urdu Tip:** Middleware ko airport security line ki tarah socho: pehle passport
> (CORS), phir bag scan (JSON parse), phir boarding pass check (JWT). Agar koi step fail ho,
> seedha error counter (errorHandler) par bhej do.

### c) Concept explained simply

Middleware is a function `(req, res, next)`. It can change the request, end the response,
or call `next()` to pass control. An error middleware has 4 arguments
`(error, req, res, next)` and must be registered last.

> **Roman Urdu Tip:** Middleware ke paas teen raaste hain: request badlo aur `next()`, khud jawab bhej do, ya error throw karo. Error wala middleware hamesha sab se aakhir mein.

### d) Interview questions

1. **[Basic] What happens if `express.json()` is placed after the routers?**
   `req.body` would be `undefined` in the routes, so `parseBody()` would see `{}` and return
   422 for every POST. Middleware runs in the order it is registered.

2. **[Basic] Authentication vs authorization in your project?**
   Authentication: `currentUser` proves who you are from the JWT. Authorization: what you may
   touch. I authorize by filtering every query by owner, for example
   `WHERE id = $1 AND owner_uid = $2` in `PostgreSQLTodoRepository.getById()`.

3. **[Medium] Why do you return 404 and not 403 when a user deletes someone else's todo?**
   `TodoService.#getTodoOrFail()` looks up by id and owner, so another user's todo is simply
   "not found". This hides whether the id exists, which avoids leaking information.

4. **[Medium] How are async errors handled?**
   Express 5 forwards rejected promises from async handlers to the error middleware. My
   controllers translate domain errors (`TodoNotFoundError` to 404, `DomainError` to 400) and
   anything unknown becomes 500 with a generic message, while the stack is logged.

5. **[Hard] How would you add refresh tokens?**
   Keep the access token short (15 minutes) and issue a long lived refresh token in an
   `httpOnly`, `Secure`, `SameSite` cookie. Add `POST /auth/refresh` that verifies and rotates
   it, and store a hash of refresh tokens in a `refresh_tokens` table so they can be revoked.
   Today my project has only access tokens and logs out on refresh of the page.

> **Roman Urdu Tip:** Authentication aur authorization ka farq misaal se do: token check = authentication, `owner_uid` filter = authorization. Yeh do lines yaad kar lo.

### e) Common mistakes

* Registering the error handler before routes.
* Trusting `owner_uid` from the request body.
* Returning stack traces to the client (my handler returns `Internal Server Error` only).
* `cors()` open to all origins in production (my MVC backend did this before the PostgreSQL rewrite).

> **Roman Urdu Tip:** Owner ID kabhi request body se mat lo. User jhoot likh sakta hai. Hamesha verified token (`req.user.uid`) se lo, jaise mere controllers karte hain.

### f) Practice task

Add `helmet` and `express-rate-limit` to `backend/DDD/src/app.js`, with a stricter limit on
`/auth/login`. Expected: response has security headers; 6 fast wrong logins return 429.

> **Roman Urdu Tip:** Helmet aur rate limit sirf do lines hain lekin security interview mein bohat points dilate hain. Yeh task pehle karo, sab se aasaan aur sab se kaam ka.

---

## 4d. Database: PostgreSQL and Sequelize

My project **already uses PostgreSQL** in the DDD backend, with the `pg` driver and raw
parameterized SQL. It does **not** use Sequelize, and it has **no migration tool**: tables are
created and altered at startup by `ensureAuthTable()` and `ensureTodoTable()` in
`backend/DDD/src/infrastructure/postgresql/schema.js`. It also uses MongoDB and Firestore.

> **Roman Urdu Tip:** Seedha bolo: "PostgreSQL use kiya hai raw SQL ke sath, Sequelize abhi nahi". Aadha sach chhupane se behtar poora sach aur seekhne ka plan.

### (i) My real data model as PostgreSQL tables

```sql
-- From backend/DDD/src/infrastructure/postgresql/schema.js (real)
CREATE TABLE users (
  id            TEXT PRIMARY KEY,
  email         TEXT UNIQUE NOT NULL,
  display_name  TEXT NOT NULL,
  password_hash TEXT,              -- NULL for Google/GitHub only accounts
  google_sub    TEXT,
  github_sub    TEXT
);
CREATE UNIQUE INDEX users_google_sub_unique ON users (google_sub) WHERE google_sub IS NOT NULL;
CREATE UNIQUE INDEX users_github_sub_unique ON users (github_sub) WHERE github_sub IS NOT NULL;

CREATE TABLE todos (
  id               TEXT PRIMARY KEY,
  title            TEXT NOT NULL,
  priority         TEXT NOT NULL,
  is_completed     BOOLEAN NOT NULL,
  created_at       TIMESTAMPTZ NOT NULL,
  completed_at     TIMESTAMPTZ,
  owner_uid        TEXT NOT NULL,     -- no foreign key today
  due_at           TIMESTAMPTZ,
  reminder_at      TIMESTAMPTZ,
  reminder_email   TEXT,
  reminder_sent_at TIMESTAMPTZ,
  reminder_option  TEXT NOT NULL DEFAULT 'NONE'
);
CREATE INDEX todos_due_reminders_index ON todos (reminder_at)
  WHERE is_completed = FALSE AND reminder_sent_at IS NULL;
```

**Improved design** (what I would say in the interview):

```sql
ALTER TABLE todos
  ADD CONSTRAINT todos_owner_fk FOREIGN KEY (owner_uid) REFERENCES users(id) ON DELETE CASCADE,
  ADD CONSTRAINT todos_priority_check CHECK (priority IN ('LOW','MEDIUM','HIGH')),
  ADD CONSTRAINT todos_title_length CHECK (char_length(title) BETWEEN 3 AND 120),
  ADD CONSTRAINT todos_reminder_before_due CHECK (reminder_at IS NULL OR reminder_at < due_at);
CREATE INDEX todos_owner_created_idx ON todos (owner_uid, created_at DESC);
```

> **Roman Urdu Tip:** Foreign key ka matlab: har todo ka owner `users` table mein mojood
> hona chahiye. Abhi mere project mein yeh rule sirf code mein hai, database mein nahi. Yeh
> baat khud bata do, interviewer impress hoga.

### (ii) Sequelize models and associations (practice code, not in project)

```js
// backend/DDD/src/infrastructure/sequelize/models.js (proposed)
import { DataTypes, Sequelize } from 'sequelize';

export const sequelize = new Sequelize(process.env.POSTGRESQL_URL, { logging: false });

export const User = sequelize.define('User', {
  id: { type: DataTypes.TEXT, primaryKey: true },
  email: { type: DataTypes.TEXT, allowNull: false, unique: true, validate: { isEmail: true } },
  displayName: { type: DataTypes.TEXT, allowNull: false, field: 'display_name' },
  passwordHash: { type: DataTypes.TEXT, field: 'password_hash' },
  googleSub: { type: DataTypes.TEXT, unique: true, field: 'google_sub' },
  githubSub: { type: DataTypes.TEXT, unique: true, field: 'github_sub' },
}, { tableName: 'users', timestamps: false });

export const Todo = sequelize.define('Todo', {
  id: { type: DataTypes.TEXT, primaryKey: true },
  title: { type: DataTypes.TEXT, allowNull: false, validate: { len: [3, 120] } },
  priority: { type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH'), allowNull: false },
  isCompleted: { type: DataTypes.BOOLEAN, allowNull: false, field: 'is_completed' },
  createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at' },
  completedAt: { type: DataTypes.DATE, field: 'completed_at' },
  ownerUid: { type: DataTypes.TEXT, allowNull: false, field: 'owner_uid' },
  dueAt: { type: DataTypes.DATE, field: 'due_at' },
  reminderAt: { type: DataTypes.DATE, field: 'reminder_at' },
  reminderEmail: { type: DataTypes.TEXT, field: 'reminder_email' },
  reminderSentAt: { type: DataTypes.DATE, field: 'reminder_sent_at' },
  reminderOption: { type: DataTypes.TEXT, allowNull: false, defaultValue: 'NONE', field: 'reminder_option' },
}, {
  tableName: 'todos',
  timestamps: false,
  indexes: [{ fields: ['owner_uid', { name: 'created_at', order: 'DESC' }] }],
});

User.hasMany(Todo, { foreignKey: 'ownerUid', as: 'todos', onDelete: 'CASCADE' });
Todo.belongsTo(User, { foreignKey: 'ownerUid', as: 'owner' });
```

> **Roman Urdu Tip:** `hasMany` aur `belongsTo` hamesha jori mein aate hain: User ke bohat todos, aur har todo aik user ka. `foreignKey: 'ownerUid'` dono taraf same hona chahiye.

### (iii) My 5 most important queries in SQL and Sequelize

| # | Use case (real function) | SQL (real, from my code) | Sequelize |
|---|---|---|---|
| 1 | List my todos, `PostgreSQLTodoRepository.getByOwner()` | `SELECT ... FROM todos WHERE owner_uid = $1 ORDER BY created_at DESC` | `Todo.findAll({ where: { ownerUid }, order: [['createdAt', 'DESC']] })` |
| 2 | One owned todo, `getById()` | `SELECT ... FROM todos WHERE id = $1 AND owner_uid = $2` | `Todo.findOne({ where: { id: todoId, ownerUid } })` |
| 3 | Save (create or update), `save()` | `INSERT INTO todos (...) VALUES (...) ON CONFLICT (id) DO UPDATE SET ...` | `Todo.upsert({ id, title, ... })` |
| 4 | Due reminders, `getDueReminders()` | `... WHERE is_completed = FALSE AND reminder_at IS NOT NULL AND reminder_at <= $1 AND reminder_sent_at IS NULL ORDER BY reminder_at LIMIT $2` | `Todo.findAll({ where: { isCompleted: false, reminderAt: { [Op.ne]: null, [Op.lte]: now }, reminderSentAt: null }, order: [['reminderAt', 'ASC']], limit })` |
| 5 | Login lookup, `PostgreSQLAuthRepository.login()` | `SELECT id, email, password_hash FROM users WHERE email = $1` | `User.findOne({ where: { email: cleanEmail }, attributes: ['id', 'email', 'passwordHash'] })` |

> **Roman Urdu Tip:** Sequelize sirf SQL likhne ka JavaScript tareeqa hai. Interview mein
> pehle SQL likho, phir Sequelize. Is se pata chalta hai ke tumhe andar ka SQL bhi aata hai.

### (iv) Indexes and which query they help

| Index | Status | Helps query |
|---|---|---|
| `users.email UNIQUE` | exists | #5 login, and blocks duplicate signup |
| `users_google_sub_unique` (partial) | exists | Google login lookup by `google_sub` |
| `users_github_sub_unique` (partial) | exists | GitHub login lookup by `github_sub` |
| `todos_due_reminders_index` (partial) | exists | #4 reminder scan |
| `todos (owner_uid, created_at DESC)` | **missing, add it** | #1 list (filter + sort from the index) and #2 |

> **Roman Urdu Tip:** Index wahan lagao jahan `WHERE` aur `ORDER BY` mein column use ho. Har column par index lagana writes ko slow karta hai, isliye sirf zaroori jagah.

### (v) Where a transaction is needed

1. `PostgreSQLAuthRepository.#findOrCreateProviderUser()`: it selects, then inserts or
   updates. Two first time Google logins at the same moment can both see "no user". Wrap it
   in `BEGIN ... COMMIT` and rely on the unique index to fail one of them cleanly.
2. Completing a todo, `TodoService.complete()`: it reads, then saves. Use one atomic
   statement instead: `UPDATE todos SET is_completed = TRUE, completed_at = now() WHERE id = $1
   AND owner_uid = $2 AND is_completed = FALSE RETURNING *`.
3. Reminder scan with more than one server: `SELECT ... FOR UPDATE SKIP LOCKED` inside a
   transaction so two workers never send the same reminder.

> **Roman Urdu Tip:** Jab bhi "pehle parho, phir likho" wala code dekho, socho: do requests ek sath aayein to kya hoga? Agar masla ho, transaction ya atomic UPDATE lagao.

### d) Interview questions

1. **[Basic] How do you prevent SQL injection?**
   I never build SQL with string concatenation. Values go as parameters, for example
   `pool.query('SELECT id FROM users WHERE id = $1 AND email = $2', [uid, email])` in
   `PostgreSQLAuthRepository.authenticate()`. The driver sends values separately from the SQL.

2. **[Basic] What does `ON CONFLICT (id) DO UPDATE` do in your `save()`?**
   It is an upsert: insert the row, and if the primary key already exists, update the listed
   columns instead. One method handles both create and complete.

3. **[Medium] What is a partial index? Where do you use one?**
   An index on only the rows that match a `WHERE`. `todos_due_reminders_index` only indexes
   incomplete, unsent reminders, so it stays small and makes the scheduler query fast.

4. **[Medium] How do you handle duplicate email signup?**
   The `email` column is `UNIQUE`. On insert, PostgreSQL raises error code `23505`; my
   `signup()` catches it and throws `ValidationException('This email is already registered
   in PostgreSQL.')`, which becomes HTTP 400.

5. **[Hard] Migrations vs `sequelize.sync()`: which and why?**
   Migrations. `sync()` guesses changes and can drop or miss data; migrations are versioned,
   reviewed files that run the same way in every environment and can be rolled back. My
   `schema.js` is a simple "run at startup" approach; I would replace it with Sequelize CLI
   migrations.

> **Roman Urdu Tip:** SQL injection ka jawab hamesha code ki line ke sath do: `$1, $2` placeholders. Interviewer ko practical saboot chahiye, sirf naam nahi.

### e) Common mistakes

* No foreign keys, so orphan rows appear (my `todos.owner_uid`).
* Using `sync({ force: true })` in production.
* Read then write without a transaction or atomic update.
* Missing index on the column used in `WHERE` and `ORDER BY`.

> **Roman Urdu Tip:** `sync({ force: true })` production mein saara data mita sakta hai. Production mein sirf migrations, aur pehle backup.

### f) Practice task

Write a migration that adds `todos_owner_fk` and `todos_owner_created_idx`, run it against a
copy of your database, and check with `EXPLAIN ANALYZE` that query #1 uses the new index.

> **Roman Urdu Tip:** `EXPLAIN ANALYZE` chalana seekh lo. "Seq Scan" dikhe to poori table parhi ja rahi hai; "Index Scan" dikhe to index kaam kar raha hai.

---

## 4e. REST API design

### All my endpoints

**DDD API (port 8000)**, routers in `backend/DDD/src/presentation/routers/`

| Method | Path | Auth | Request body | Success | Errors |
|---|---|---|---|---|---|
| GET | `/` | No | none | 200 `{status, architecture, database}` | 500 |
| POST | `/auth/signup` | No | `{email, password (min 6), display_name?}` | 201 `{uid, email, token, message}` | 422 invalid body, 400 duplicate email |
| POST | `/auth/login` | No | `{email, password}` | 200 `{uid, email, token, message}` | 422, 401 wrong credentials |
| POST | `/auth/google` | No | `{credential (min 20)}` | 200 auth response | 422, 401 |
| POST | `/auth/github` | No | `{code (5 to 500)}` | 200 auth response | 422, 401 |
| GET | `/todos` | Bearer | none | 200 `Todo[]` | 401 |
| POST | `/todos` | Bearer | `{title, priority?, due_at?, reminder_option?, custom_reminder_at?}` | 201 `Todo` | 422, 400 domain rule, 401 |
| PATCH | `/todos/:todoId/complete` | Bearer | none | 200 `Todo` | 400 already completed, 404, 401 |
| DELETE | `/todos/:todoId` | Bearer | none | 204 empty | 404, 401 |

Every error is `{ "detail": "message" }` from `errorHandler.js`.

**MVC API (port 8001, used by the frontend):** the same auth and todo endpoints plus
`GET /todos/:todoId`, all todo routes protected by `requireAuth`. Full table in **A7**.

> **Roman Urdu Tip:** Endpoint table yaad karne ka shortcut: auth ke 4 POST, todos ke 4 (GET, POST, PATCH, DELETE), aur aik health check. Total 9 DDD endpoints.

### What is good

* Plural resource nouns (`/todos`), correct verbs, 201 on create, 204 on delete.
* 422 for shape errors, 400 for business rule errors, 401 for auth, 404 for not found.
* One error format. Owner from token, not from the body.

> **Roman Urdu Tip:** Achhi cheezein batate waqt confident raho, lekin aakhir mein aik kamzori bhi bolo. Balanced jawab mature lagta hai.

### What breaks REST rules, and fixes

| Problem | Where | Fix |
|---|---|---|
| Action in the URL: `/todos/:id/complete` | `routers/todos.js` | `PATCH /todos/:id` with body `{ "is_completed": true }` (keep the old route for compatibility) |
| No `GET /todos/:id` in DDD | `routers/todos.js` | Add it, reusing `getById()` |
| No update of title/priority | DDD API | `PATCH /todos/:id` with partial body |
| No pagination or filtering on the server | `GET /todos` | `GET /todos?limit=20&cursor=...&status=open` |
| No versioning | all routes | Prefix `/api/v1` |

> **Roman Urdu Tip:** REST mein URL "cheez" (noun) batata hai aur method "kaam" (verb).
> `/todos/5/complete` mein kaam URL mein aa gaya. Interview mein yeh khud point kar do aur
> fix batao: yeh maturity dikhata hai.

### Interview questions

1. **[Basic] PUT vs PATCH?** PUT replaces the whole resource, PATCH changes some fields. My
   complete route is PATCH because it changes only `is_completed` and `completed_at`.
2. **[Basic] Why 201 and not 200 on create?** 201 means "created". My `todoController.create`
   returns `res.status(201).json(todo)`.
3. **[Medium] 401 vs 403?** 401: not authenticated (no or bad token, `currentUser.js`). 403:
   authenticated but not allowed. I return 404 for another user's todo to hide its existence.
4. **[Medium] Is `DELETE /todos/:id` idempotent in your API?** The effect is idempotent (the
   todo is gone), but the second call returns 404 because `TodoService.delete()` checks
   ownership first. Both are acceptable; many APIs return 204 on repeat.
5. **[Hard] How would you design pagination for `GET /todos`?** Cursor based:
   `WHERE owner_uid = $1 AND (created_at, id) < ($2, $3) ORDER BY created_at DESC, id DESC LIMIT $4`,
   return `nextCursor`. It stays fast on large tables, unlike big `OFFSET` values.

> **Roman Urdu Tip:** Status code sawalon ka trick: 2xx kamyab, 4xx client ki galti, 5xx server ki galti. Phir apna specific code (201, 204, 422) batao.

### Common mistakes and practice task

Mistakes: 200 for everything, verbs in URLs, leaking stack traces, different error shapes.
**Practice:** add `GET /todos/:todoId` to the DDD router and controller. Expected: 200 for
your todo, 404 for another user's.

> **Roman Urdu Tip:** Har galti par 200 bhejna sab se buri aadat hai. Frontend ko status code se pata chalna chahiye ke kya hua.

---

## 4f. OOP and SOLID

### Real examples in my code

| Concept | Real example |
|---|---|
| Class and object | `TodoItem` in `backend/DDD/src/domain/todo.js`; `new TodoItem({...})` |
| Encapsulation | `TodoItem.complete()` is the only way to complete; it checks `isCompleted` first. `TodoService.#getTodoOrFail()` and `AuthSecurity.#derivePasswordHash()` are private (`#`). Value objects `TaskTitle`, `EmailAddress` are frozen with `Object.freeze(this)` |
| Abstraction | `TodoRepository`, `AuthRepository` (`domain/`), `EmailSender` (`domain/notification.js`): services know *what* they can do, not *how* |
| Inheritance | `class PostgreSQLTodoRepository extends TodoRepository`; error tree `InvalidEmailError extends ValidationException`, `TaskAlreadyCompletedError extends DomainError` |
| Polymorphism | `TodoService` calls `this.repository.save(todo)`; the real object can be Postgres, Mongo or Firestore. `ResendEmailSender extends EmailSender` |
| Composition | `TodoItem` *has a* `ReminderSettings`; `TodoService` *has a* repository (injected) |

> **Roman Urdu Tip:** OOP ka har pillar apni class se jor do. Interviewer jab "example do" kahe, to tumhara jawab `TodoItem` ya `TodoRepository` hona chahiye, "Animal aur Dog" nahi.

### SOLID in my project

| Letter | Where it is applied | Where it is broken |
|---|---|---|
| **S** Single responsibility | Controller (HTTP), service (use case), repository (storage) are separate files | MVC `backend/MVC/src/controllers/todoController.js` does HTTP + rules + database + logging |
| **O** Open/closed | New database = new adapter class + one branch in `createRepositories()`; services do not change | `createRepositories()` itself has an `if` per database |
| **L** Liskov substitution | Any `TodoRepository` subclass works in `TodoService` | Mongo `getByOwner()` is unsorted while Postgres sorts newest first: a small behavior difference |
| **I** Interface segregation | `EmailSender` has one method | `AuthRepository` has 5 methods (signup, login, Google, GitHub, authenticate); could split into `PasswordAuth`, `SocialAuth`, `SessionVerifier` |
| **D** Dependency inversion | `new TodoService(todoRepository)` in `app.js`; services depend on the abstract repository | `createApp()` calls `createRepositories()` directly, so tests cannot inject fakes easily |

> **Roman Urdu Tip:** SOLID ke har letter ke liye aik "yahan follow kiya" aur aik "yahan toota" yaad rakho. Toota hua example batana honesty aur samajh dono dikhata hai.

### Small refactor: SRP for the MVC complete route (older Firestore version; the current Sequelize refactor is in A8)

```js
// BEFORE (backend/MVC/src/controllers/todoController.js, simplified)
router.patch('/:todoId/complete', async (req, res) => {
  const docRef = collection().doc(todoId);
  const doc = await docRef.get();
  if (!doc.exists) throw notFound(todoId);
  const updated = markCompleted(doc.data());
  await docRef.update({ is_completed: true, completed_at: updated.completed_at });
  res.json(todoResponse(updated));
});

// AFTER: controller only does HTTP; service owns the workflow; repo owns Firestore
class TodoService {
  constructor(repo) { this.repo = repo; }               // D: injected
  async complete(id) {
    const todo = await this.repo.findById(id);
    if (!todo) throw new TodoNotFoundError(id);
    const updated = markCompleted(todo);                // rule stays in the model
    await this.repo.update(id, { is_completed: true, completed_at: updated.completed_at });
    return updated;
  }
}
router.patch('/:todoId/complete', async (req, res) => {
  res.json(todoResponse(await todoService.complete(req.params.todoId)));
});
```

> **Roman Urdu Tip:** OOP ke chaar pillar apne code se yaad rakho: Encapsulation =
> `complete()` method, Abstraction = `TodoRepository`, Inheritance = `extends TodoRepository`,
> Polymorphism = aik `save()` teen databases. Definition ke baad foran apni file ka naam lo.

### Interview questions

1. **[Basic] What is encapsulation in your project?** Keeping data and the rules that change
   it together and hiding internals. `TodoItem.complete()` throws
   `TaskAlreadyCompletedError` if already done, so no caller can skip that rule.
2. **[Basic] Abstract class vs interface?** An interface is only a contract; an abstract class
   can also hold shared code. JavaScript has neither keyword, so my `TodoRepository` is a base
   class whose methods throw `'Not implemented'`. In TypeScript I would make it an `interface`.
3. **[Medium] Show polymorphism.** `TodoService.create()` calls `this.repository.save(todo)`.
   With `DATABASE=postgresql` it runs an SQL upsert; with `mongodb` it runs `replaceOne`;
   with `firestore` it sends a REST PATCH. Same call, different behavior.
4. **[Medium] Composition vs inheritance: where do you prefer composition?** `TodoItem` holds a
   `ReminderSettings` object instead of inheriting from it, because a todo *has* a reminder,
   it *is not* a reminder. Composition is easier to change.
5. **[Hard] Which SOLID principle does `createApp()` break, and how would you fix it?**
   Dependency inversion for testing: it builds real repositories itself. Change it to
   `createApp(settings, { todoRepository, authRepository, emailSender })` with defaults, so a
   test can pass in-memory fakes.

**Practice task:** make `createApp()` accept injected repositories and write one test that
uses an in-memory `TodoRepository`.

> **Roman Urdu Tip:** Dependency inversion ka asaan matlab: class apni zaroorat khud nahi banati, bahar se leti hai. `new TodoService(todoRepository)` is ki seedhi misaal hai.

---

## 4g. Architecture: monolith and microservices

### Is my project a monolith?

Yes. `backend/DDD` is **one deployable Node process** (`server.js`) that contains auth, todos
and the reminder scheduler, sharing one database. It is a **modular monolith**: the code is
split into clear layers and features.

**Why that is fine:** one developer, small traffic, simple deployment, one database
transaction, easy debugging. Microservices solve team and scaling problems I do not have yet.

> **Roman Urdu Tip:** Interview mein kabhi mat bolo "monolith bura hai". Bolo "is size ke
> liye monolith sahi hai, aur mera code itna modular hai ke zaroorat pare to services mein
> toot sakta hai". Yeh balanced engineer ka jawab hai.

### How I would split it into microservices

```text
                        +--------------------+
   React (S3+CloudFront)|    API Gateway     |  JWT check, rate limit, routing
   ------------------>  | (AWS API Gateway / |
                        |   Nginx)           |
                        +---------+----------+
              /auth/*             |  /todos/*
        +-----------+      +------+-------+
        | Auth      |      | Todo service |---- publishes "TodoCreated",
        | service   |      | (todos DB)   |     "TodoCompleted", "TodoDeleted"
        | (users DB)|      +------+-------+            |
        +-----------+             |                    v
                                  |            +---------------+   +--------+
                                  |            | Message queue |-->|Notifi- |--> Resend
                                  |            | (SQS/RabbitMQ)|   |cation  |
                                  |            +---------------+   |service |
                                                                   +--------+
```

| Service | Code it would take from my project | Own database |
|---|---|---|
| Auth service | `AuthService`, `*/authRepository.js`, `security.js`, `githubOAuth.js` | `users` |
| Todo service | `TodoService`, `*/todoRepository.js`, `domain/todo.js` | `todos` |
| Notification service | `ReminderService`, `reminderScheduler.js`, `resendEmailSender.js` | `reminders` (copy of reminder fields) |

Communication: synchronous HTTP through the gateway for user requests; asynchronous events
through a queue between todo and notification services.

> **Roman Urdu Tip:** Microservice ka rule: har service ka apna database. Agar do services aik hi table share karein, to woh asal mein microservices nahi.

### Problems this creates

* **Auth check per request:** today `currentUser` checks the user in the same database. Across
  services, the todo service must trust the JWT (switch to RS256 so only auth can sign).
* **Data consistency:** reminders live in another database; events can arrive late or twice,
  so consumers must be idempotent (my Resend idempotency key idea helps).
* **More deployment, monitoring and tracing work**, network failures, versioned contracts.
* **No joins across services.**

> **Roman Urdu Tip:** Microservices ke nuksan zaroor batao: network fail, data consistency, zyada deployment. Sirf faide batana beginner ka jawab hai.

### Interview questions

1. **[Basic] Monolith vs microservices?** One deployable app vs many small deployables, each
   owning its data. Mine is a modular monolith.
2. **[Medium] What does an API gateway do?** Single entry point: routing, auth, rate limits,
   TLS, logging.
3. **[Medium] Sync vs async communication?** HTTP when the caller needs an answer now;
   queue events when work can happen later, like sending a reminder email.
4. **[Hard] How do you keep data consistent without a shared transaction?** Events plus
   idempotent consumers, the outbox pattern (save the event in the same DB transaction as the
   change, then publish), and sagas for multi step workflows.
5. **[Hard] Which part of your app would you extract first and why?** The notification
   service: it is already separate behind `EmailSender` and `ReminderService`, it runs on a
   timer, and it could scale independently without touching user requests.

**Practice task:** write a 1 page design doc in `docs/` (later, not now) for extracting the
notification service, including the event schema `TodoReminderScheduled`.

> **Roman Urdu Tip:** Sync = foran jawab chahiye (HTTP). Async = baad mein ho jaye to chalega (queue). Reminder email async ka perfect example hai.

---

## 4h. Git, deployment and AWS

### Today

* Git: 59 commits, branches `main`, `feature/node-express-backend`,
  `codex/backup-before-latest-pull`. Descriptive messages like "Move authentication rules
  into domain".
* `.gitignore` excludes `.env`, `*serviceAccountKey.json`, `node_modules/`, `dist/`.
* **Deployment: Not used in this project.** It runs locally only. No Dockerfile, no CI.
  **DO NOT CLAIM** any AWS, Docker or CI/CD experience from this project.

> **Roman Urdu Tip:** Deployment ke sawal par pehla jumla: "Is project ko maine abhi deploy nahi kiya." Phir plan sunao. Pehle sach, phir knowledge.

### How I would deploy it on AWS (plan)

| Part | AWS service | Notes |
|---|---|---|
| React build (`npm run build` makes `dist/`) | S3 + CloudFront | Static files, HTTPS, caching. `VITE_API_URL` set at build time |
| Express API | ECS Fargate (Docker) or EC2 / Elastic Beanstalk | Run 2+ tasks behind an Application Load Balancer |
| PostgreSQL | RDS for PostgreSQL | Private subnet, automated backups |
| Secrets (`AUTH_TOKEN_SECRET`, `RESEND_API_KEY`, `POSTGRESQL_URL`) | AWS Secrets Manager or SSM Parameter Store | Injected as environment variables; my `config.js` already reads env vars |
| Logs | CloudWatch Logs | My `logging.js` prints to stdout, which CloudWatch collects |
| CI/CD | GitHub Actions | Lint, build, test, build image, push to ECR, deploy |

**Important for scaling:** my reminder scheduler runs inside the API process. With 2 API
tasks, both would scan. Fix: run the scheduler as one separate task, or use
`FOR UPDATE SKIP LOCKED`.

> **Roman Urdu Tip:** AWS sawal par pehle seedha bolo "is project ko maine deploy nahi kiya",
> phir 30 second mein plan sunao: S3 + CloudFront frontend, ECS ya EC2 backend, RDS database,
> Secrets Manager. Imaandari + plan = achha jawab.

### Interview questions

1. **[Basic] Why not commit `.env`?** It holds secrets. My `.gitignore` excludes it and I
   share `.env.example` with placeholder values instead.
2. **[Medium] How do environment variables reach the app on AWS?** ECS task definition or
   Beanstalk config, reading from Secrets Manager. `config.js` `loadSettings()` fails at startup
   if one is missing, which is good for catching mistakes early.
3. **[Medium] EC2 vs ECS?** EC2 is a virtual server you manage. ECS runs Docker containers;
   with Fargate you do not manage servers.
4. **[Hard] Why S3 + CloudFront for React?** The build is static files; S3 stores them cheaply
   and CloudFront serves them from edge locations with caching and HTTPS.
5. **[Hard] What breaks if you run 3 copies of your API?** The in-process reminder scheduler
   triple scans; in-memory request counter in `logging.js` is per process (harmless). Fix the
   scheduler with a leader or row locks.

**Practice task:** see Section 11 for a Dockerfile and a GitHub Actions workflow.

> **Roman Urdu Tip:** `.env` commit na karna aur `.env.example` share karna, yeh choti si baat interviewer ko batati hai ke tum secrets ki zimmedari samajhte ho.

---

## 4i. Testing, performance and scalability

### Tests today

**Not used in this project** in this branch. An old Python test file
`backend/DDD/tests/test_domain_and_security.py` was deleted in commit `32d7215`.
**DO NOT CLAIM** automated test experience from this project.

> **Roman Urdu Tip:** Tests nahi hain to seedha mano. Phir batao kaunse test pehle likhoge aur kyun: domain rules sab se aasaan aur sab se zaroori hain.

### Tests I would add (Jest + Supertest)

```js
// backend/DDD/test/domain.test.js (proposed)
import { TaskTitle, TodoItem, TaskAlreadyCompletedError } from '../src/domain/todo.js';

test('title is trimmed and must be 3 to 120 characters', () => {
  expect(new TaskTitle('  Buy milk  ').value).toBe('Buy milk');
  expect(() => new TaskTitle('ab')).toThrow('at least 3');
});

test('a todo cannot be completed twice', () => {
  const todo = TodoItem.create({ title: 'Write tests', priority: 'high', ownerUid: 'u1',
    ownerEmail: 'a@b.com', dueAt: null, reminderOption: 'NONE', customReminderAt: null });
  todo.complete();
  expect(() => todo.complete()).toThrow(TaskAlreadyCompletedError);
});
```

```js
// backend/DDD/test/todos.api.test.js (proposed, needs createApp to accept fakes)
import request from 'supertest';
test('GET /todos without token returns 401', async () => {
  const res = await request(app).get('/todos');
  expect(res.status).toBe(401);
  expect(res.body.detail).toBe('Not authenticated');
});
```

> **Roman Urdu Tip:** Unit test aik cheez ko akela check karta hai, jaise `TaskTitle`. Isliye domain layer test karna sab se aasaan hai, us mein database ki zaroorat nahi.

### Performance and scalability

| Topic | Status in my project | Improvement |
|---|---|---|
| N+1 queries | Not present: `getByOwner()` uses one query. Would appear if I loaded each todo's owner separately | Use a JOIN or Sequelize `include` |
| Pagination | **Missing**: `GET /todos` returns all rows; Firestore `getByOwner()` loops all pages | Cursor pagination (Section 4e) |
| Caching | Not used | Cache `GET /todos` per user in Redis, invalidate on create/complete/delete |
| Rate limiting | **Missing** | `express-rate-limit` on `/auth/*` |
| Connection pooling | **Used**: `new pg.Pool(...)` in `repositoryFactory.js` | Tune `max`, use RDS Proxy |
| Event loop blocking | `pbkdf2Sync` in `security.js` | async `pbkdf2` |
| Frontend | `createSelector` memoization, per item loading state | Virtualize long lists |
| Indexes | Partial reminder index, unique indexes | Add `(owner_uid, created_at DESC)` |

> **Roman Urdu Tip:** "100,000 users" wale sawal ka formula: pehle bottleneck dhoondo
> (database, CPU), phir hal: index, pagination, cache, zyada servers load balancer ke peeche,
> aur background kaam alag worker mein. Har point ke sath apne project ki file ka naam lo.

### Interview questions

1. **[Basic] Unit vs integration test?** Unit: one piece alone (`TaskTitle`). Integration:
   pieces together (HTTP route + service + database).
2. **[Medium] What is N+1 and do you have it?** One query for a list plus one per item. I
   do not have it today because todos are loaded in one query.
3. **[Medium] Why a connection pool?** Opening a DB connection is slow; a pool reuses a fixed
   set. `pg.Pool` in `createPostgreSQLRepositories()` is shared by both repositories.
4. **[Hard] Offset vs cursor pagination?** Offset is simple but slow for big offsets and can
   skip or repeat rows when data changes. Cursor uses the last seen key and stays fast.
5. **[Hard] How would you test the reminder scheduler?** Inject a fake `EmailSender` and an
   in memory repository into `ReminderService`, call `processDue(fixedNow)`, assert one email
   was sent and `reminder.sentAt` is set, then call again and assert zero.

**Practice task:** install Jest, write the two domain tests above, run `npx jest`.

> **Roman Urdu Tip:** Offset pagination "page 500" par slow ho jati hai. Cursor pagination "last dekha hua item" yaad rakhta hai aur hamesha tez rehti hai.

---

# 5. HONEST CODE REVIEW

Real findings from reading the code. Severity: High, Medium, Low.

| # | Severity | Finding | File and function | Why it matters | Short fix |
|---|---|---|---|---|---|
| 1 | Fixed | MVC todo routes had **no authentication** and no owner | `backend/MVC/src/controllers/todoController.js` | Was public data | **Fixed:** `requireAuth` + `owner_uid` FK and filters (A10) |
| 2 | High | **Signup race in Firestore**: check then write. Two signups with the same email at the same time both pass the check, and the second `PATCH` overwrites the first account (same document key, the email hash) | `backend/DDD/src/infrastructure/firestore/authRepository.js`, `signup()` | A user can lose their account or password | Create with a precondition: add `?currentDocument.exists=false` to the PATCH URL, treat HTTP 409/400 FAILED_PRECONDITION as "already registered" |
| 3 | Medium | **No rate limiting** on `/auth/login`, `/auth/signup` | `backend/DDD/src/app.js` | Password brute force | `express-rate-limit`, for example 5 tries per minute per IP |
| 4 | Medium | **Event loop blocking**: `pbkdf2Sync` with 120,000 iterations | `backend/DDD/src/infrastructure/security.js`, `#derivePasswordHash()` | Every login blocks all other requests while hashing | `promisify(crypto.pbkdf2)` and `await` |
| 5 | Medium | **Lost update on complete**: read, change in memory, upsert whole row | `backend/DDD/src/application/todoService.js`, `complete()` + `PostgreSQLTodoRepository.save()` | Two parallel requests both succeed; later write wins | Atomic `UPDATE ... WHERE is_completed = FALSE RETURNING *` |
| 6 | Medium | **No pagination** | `GET /todos`, all `getByOwner()` | Response and memory grow without limit | Cursor pagination with `limit` |
| 7 | Medium | **No foreign key** from `todos.owner_uid` to `users.id`, and no `owner_uid` index in PostgreSQL | `backend/DDD/src/infrastructure/postgresql/schema.js`, `ensureTodoTable()` | Orphan rows; slow list query on big tables | Add FK and `(owner_uid, created_at DESC)` index |
| 8 | Medium | **No tests and no CI** | repository | Regressions are found by users | Jest + Supertest + GitHub Actions (Section 11) |
| 9 | Low | No security headers (`helmet`) | `backend/DDD/src/app.js` | Missing protections like `X-Content-Type-Options` | `app.use(helmet())` |
| 10 | Fixed | MVC `cors()` allowed all origins | `backend/MVC/server.js` | Any site could call the API | **Fixed:** `cors({ origin: settings.corsOrigins })` |
| 11 | Low | Provider login select then insert without a transaction | `backend/DDD/src/infrastructure/postgresql/authRepository.js`, `#findOrCreateProviderUser()` | Rare race gives a confusing 401 | `BEGIN/COMMIT` and retry on unique violation |
| 12 | Low | Startup schema code instead of versioned migrations | `postgresql/schema.js` | Hard to review, roll back, or know the schema version | Sequelize CLI or node-pg-migrate |
| 13 | Low | Mongo `getByOwner()` is unsorted, Postgres sorts newest first | `backend/DDD/src/infrastructure/mongodb/todoRepository.js` | Same API, different order (UI re-sorts, so hidden) | `.sort({ created_at: -1 })` |
| 14 | Low | `ConfirmModal` effect re-runs every parent render | `frontend/src/components/TodoDashboard.jsx` (`onCancel` arrow) | Focus jumps, listener churn | `useCallback` |
| 15 | Low | Session lost on page refresh (token only in memory) | `frontend/src/features/auth/authSession.js` | Bad user experience | Refresh token in `httpOnly` cookie |
| 16 | Low | Reminder scheduler inside the API process | `backend/DDD/server.js`, `ReminderScheduler.start()` | Duplicate scans when scaled to many instances | Separate worker or `FOR UPDATE SKIP LOCKED` |

> **Roman Urdu Tip:** Code review table mein se 3 "High/Medium" points pakke yaad karo: DDD Firestore signup race, rate limit, aur pagination. MVC ki auth wali kami ab theek ho chuki hai, yeh bhi batao. Yeh tumhari critical soch dikhate hain.

### 5 improvements I can speak about confidently

1. **"I would add rate limiting and helmet."** Brute force on `/auth/login` is the most
   realistic attack on my API. Two lines in `app.js`.
2. **"I would make password hashing async."** `pbkdf2Sync` blocks Node's single thread;
   async `pbkdf2` moves it to the thread pool.
3. **"I would fix two race conditions."** Firestore signup overwrite, and complete as a lost
   update. Fix with a create precondition and an atomic conditional `UPDATE`.
4. **"I would add pagination, a foreign key and an index."** Cursor pagination on
   `GET /todos`, `todos_owner_fk`, and `(owner_uid, created_at DESC)`.
5. **"I would add tests and CI."** Domain unit tests first (`TaskTitle`, `TodoItem`,
   `ReminderSettings.create()`), then Supertest for routes, run by GitHub Actions on every push.

> **Roman Urdu Tip:** "What would you improve?" par kabhi "kuch nahi" mat bolo. Teen se
> paanch real points do, har point mein file ka naam, problem, aur fix. Is se lagta hai tum
> apna code critically dekh sakte ho, jo senior engineer ki nishani hai.

---

# 6. 40 PROJECT QUESTIONS

### Architecture and choices

1. **[Basic] What does your project do?**
   A task manager with email, Google and GitHub login, priorities, due dates and email
   reminders. React + Redux frontend, Express backend in DDD layers, PostgreSQL, MongoDB or
   Firestore.

2. **[Basic] Why React?**
   Component model, huge ecosystem, and it is the job's stack. My UI is split into reusable
   parts like `Button`, `Input`, `TodoItem`.

3. **[Basic] Why Express?**
   Minimal and flexible, so I can choose my own structure (DDD layers). Express 5 also passes
   async errors to the error middleware.

4. **[Medium] Why DDD instead of plain MVC?**
   I wanted business rules independent of the database. I built both: `backend/MVC` is
   simpler but its controller mixes HTTP, rules and Sequelize queries; `backend/DDD` keeps rules in
   `domain/`, so the same rules run on three databases.

5. **[Medium] Isn't DDD over-engineering for a todo app?**
   For a pure todo list, yes, partly. I chose it to learn and to support multiple databases
   and reminders. I can explain the trade off: more files, but changes stay local.

6. **[Medium] Why Redux Toolkit and not Context?**
   Several screens share auth and todo data with async loading states. RTK gives thunks,
   Immer and DevTools. For only the user object, Context would be enough.

7. **[Hard] How does your app support three databases?**
   Services depend on `TodoRepository` and `AuthRepository` contracts. `createRepositories()`
   reads `DATABASE` and builds matching adapters. The JWT carries `database`, so tokens do not
   cross databases.

8. **[Hard] You rewrote the backend from FastAPI to Express. How did you keep the frontend working?**
   Same routes, same JSON field names (`is_completed`, `owner_uid`), same error shape
   `{ detail }`, same status codes, same password hash and JWT format. The frontend did not
   change.

> **Roman Urdu Tip:** "Why this tech?" ka jawab hamesha zaroorat se do: "mujhe teen databases support karne the, isliye DDD". Fashion ya trend wala jawab mat do.

### Frontend

9. **[Basic] How does the frontend call the backend?**
   Axios instance in `client.js` with `baseURL` from `VITE_API_URL`; `todoApi.js` and
   `authApi.js` wrap each endpoint.

10. **[Basic] Where is the token stored and why?**
    In a module variable in `authSession.js`, not `localStorage`, so an XSS script cannot read
    it from storage. Trade off: refresh logs you out.

11. **[Medium] How does the token reach protected requests?**
    The Axios request interceptor in `client.js` reads `readToken()` and sets
    `Authorization: Bearer ...`.

12. **[Medium] What happens when the token expires?**
    Backend returns 401. The response interceptor calls the handler set in `main.jsx`, which
    dispatches `expireSession()`; auth and todos reset and the login screen shows.

13. **[Medium] How do filter, search and sort work?**
    Redux `taskView` slice stores `filter`, `query`, `sort`. `selectVisibleTodos` in
    `todosSelectors.js` derives the list with `createSelector`, so it recalculates only when
    inputs change.

14. **[Medium] Why `completingIds` as an object?**
    Each todo shows its own spinner. `completingIds[id] = true` on pending and deleted on
    fulfilled or rejected, so other rows stay clickable.

15. **[Hard] Why does `GitHubCallback` use a ref called `started`?**
    StrictMode runs effects twice in development, and a GitHub code works only once. The ref
    makes sure the exchange happens a single time.

16. **[Hard] How do you validate the form, and why validate twice?**
    `AddTodoForm.handleSubmit` checks title length and reminder times for quick feedback. The
    server validates again with Zod and the domain, because the client can be bypassed.

> **Roman Urdu Tip:** Frontend sawalon mein data flow batao: component, thunk, API, interceptor. Agar flow saaf bata diya to aadha interview jeet liya.

### Backend

17. **[Basic] What is middleware? Name yours in order.**
    `cors`, `express.json`, `requestLogger`, routers (with `currentUser` on `/todos`), then
    `errorHandler`.

18. **[Basic] How do you validate requests?**
    Zod schemas in `schemas.js` via `parseBody()`; failures return 422 with the field name.
    Domain classes check business rules (400).

19. **[Medium] How do you hash passwords?**
    PBKDF2 SHA256, 120,000 iterations, random 16 byte salt, stored as `salt:hash`; compared
    with `timingSafeEqual` (`security.js`).

20. **[Medium] What is in your JWT?**
    `sub` (user id), `email`, `database`, `iat`, `exp`. Signed HS256 with `AUTH_TOKEN_SECRET`.

21. **[Medium] Why check the database on every request if the JWT is valid?**
    `repository.authenticate()` confirms the user still exists, so a deleted user's token stops
    working. Cost: one indexed lookup per request.

22. **[Medium] How do Google and GitHub login work?**
    Google: the browser gets an ID token; the server verifies it with `google-auth-library`.
    GitHub: the browser gets a code; the server exchanges it with the client secret and reads
    the verified email. Both then find or create a local user.

23. **[Hard] How do you stop account takeover through Google login?**
    `GoogleAccountPolicy.shouldLink()` only links an existing password account if the email is
    Gmail or a Workspace domain (`hd` claim), and rejects a different Google subject.

24. **[Hard] How do reminder emails work?**
    `ReminderSettings.create()` calculates `reminderAt`. `ReminderScheduler` runs
    `processDue()` every N seconds; due todos get an email through `ResendEmailSender`, then
    `markReminderSent()` and `save()`. An idempotency key prevents duplicate sends on retry.

25. **[Hard] What if the email provider is down?**
    `processDue()` catches the error per todo, counts it as failed, and does not mark it sent,
    so the next scan retries it.

> **Roman Urdu Tip:** Backend sawalon mein security points bolna mat bhoolo: hashing, JWT, Google linking policy, OAuth state. Yeh tumhare project ki khaas baatein hain.

### Database

26. **[Basic] SQL or NoSQL for this app?**
    SQL fits: users and todos are related, structured, and need constraints. I support Mongo
    and Firestore to learn the difference.

27. **[Medium] How do you prevent duplicate users?**
    Unique constraint on `users.email` (Postgres), unique index (Mongo), email hash document
    key (Firestore). Postgres error `23505` becomes a friendly 400.

28. **[Medium] How is SQL injection prevented?**
    Parameterized queries with `$1, $2` in every repository.

29. **[Medium] What indexes do you have?**
    Unique `email`, partial unique `google_sub` and `github_sub`, partial
    `todos_due_reminders_index`. Missing: `(owner_uid, created_at DESC)`.

30. **[Hard] What if two users update the same record at the same time?**
    Todos belong to one owner, so it is the same user in two tabs. Today `complete()` reads
    then writes, so the last write wins. I would use an atomic `UPDATE ... WHERE
    is_completed = FALSE RETURNING *` or optimistic locking with a `version` column.

31. **[Hard] How would you move to Sequelize?**
    Define `User` and `Todo` models with `hasMany`/`belongsTo`, create migrations from the
    current schema, then write `SequelizeTodoRepository` implementing the same
    `TodoRepository` contract. Services do not change.

> **Roman Urdu Tip:** "Two users same record" wale sawal ka jawab: pehle batao abhi kya hota hai (last write wins), phir fix (atomic UPDATE ya version column). Dono hissay zaroori.

### Scale, security, operations

32. **[Hard] How does it scale to 100,000 users?**
    Add pagination and the owner index, run several API instances behind a load balancer
    (stateless JWT makes this easy), RDS with read replicas, Redis cache for lists, move the
    scheduler to one worker with row locking, and rate limit auth.

33. **[Medium] Is your API stateless?**
    Yes for requests: the JWT carries identity. The only in-process state is the scheduler
    timer and the log counter.

34. **[Medium] How do you handle errors?**
    Domain errors are translated in controllers to `HttpError`; `errorHandler.js` returns
    `{ detail }`; unknown errors become 500 and the stack is logged.

35. **[Medium] How do you debug a 500?**
    Check the terminal log line with the request label from `logging.js`, read the stack,
    reproduce with Postman, add a breakpoint with `node --inspect`.

36. **[Medium] What about CORS?**
    DDD allows only origins from `CORS_ORIGINS`. The browser blocks other sites from reading
    responses.

37. **[Hard] What security issues does your project still have?**
    No rate limiting, no helmet, sync hashing in DDD, the DDD Firestore signup race, and no
    pagination. (Section 5 and A10.)

38. **[Medium] How do you manage configuration?**
    `config.js` reads `.env` with dotenv, validates every value, and stops startup with a
    clear message if one is missing.

> **Roman Urdu Tip:** Scale sawal par aik aik bottleneck lo aur us ka hal batao. "Zyada servers laga denge" akela jawab kamzor hai; database aur cache bhi bolo.

### Process

39. **[Basic] How do you use Git?**
    Small descriptive commits, feature branches like `feature/node-express-backend`, `.gitignore`
    for secrets.

40. **[Medium] What was the hardest part?**
    Getting auth right across three databases: database bound tokens, safe Google linking, and
    keeping all three adapters behaving the same.

> **Roman Urdu Tip:** Har jawab ka format: pehle seedha jawab aik line mein, phir "for example
> in my project..." aur file ka naam. Lambi kahani mat sunao jab tak interviewer na poochay.

---

# 7. PRACTICE TASKS FROM MY PROJECT

These are tasks to do later, on your own. Each lists the file to change and the expected result.

| # | Task | Files | Expected result |
|---|---|---|---|
| 1 | Add cursor pagination to `GET /todos?limit=20&cursor=...` | `presentation/routers/todos.js`, `todoController.js`, `todoService.js`, `postgresql/todoRepository.js` | Response `{ items, nextCursor }`; second page continues with no duplicates |
| 2 | Add role based access: `role` column (`user`, `admin`), admin only `GET /admin/todos` | `postgresql/schema.js`, `security.js` (add `role` claim), new `requireRole('admin')` middleware | Normal user gets 403, admin gets 200 |
| 3 | Write custom hook `useTodos()` | new `frontend/src/hooks/useTodos.js`, `TodoDashboard.jsx` | Dashboard uses one hook; behavior unchanged |
| 4 | Convert `getDueReminders()` to Sequelize | new `infrastructure/sequelize/todoRepository.js` | Same todos returned as the SQL version |
| 5 | Add unique constraint on `(owner_uid, lower(title))` for open todos and handle error `23505` | `postgresql/schema.js`, `postgresql/todoRepository.js`, `todoController.js` | Duplicate open title returns 409 `{ detail: 'You already have this task.' }` |
| 6 | Jest test for `ReminderSettings.create()` | new `backend/DDD/test/reminder.test.js` | Tests for: no due date + reminder fails; reminder after due fails; 1_HOUR offset correct |
| 7 | Atomic complete with `UPDATE ... RETURNING` | `postgresql/todoRepository.js` (new `completeIfOpen()`), `todoService.js` | Two parallel PATCH calls: one 200, one 400 |
| 8 | Rate limit `/auth/login` | `app.js` | 6th wrong login in 1 minute returns 429 |

> **Roman Urdu Tip:** In mein se 2 ya 3 tasks interview se pehle zaroor karo (pagination,
> Jest test, rate limit). Phir interview mein bolo "maine abhi add kiya hai", aur woh sach hoga.

## 7.1 DSA warm ups using my own data

Sample data shape (same as `todoOutput()` in `backend/DDD/src/application/dto.js`):

```js
const todos = [
  { id: 'a', title: 'Write tests', priority: 'HIGH', is_completed: false, created_at: '2026-12-01T09:00:00Z', due_at: '2026-12-05T09:00:00Z' },
  { id: 'b', title: 'Read docs', priority: 'LOW', is_completed: true, created_at: '2026-12-01T10:00:00Z', due_at: null },
  { id: 'c', title: 'Fix bug', priority: 'HIGH', is_completed: false, created_at: '2026-12-02T08:00:00Z', due_at: '2026-12-03T12:00:00Z' },
];
```

> **Roman Urdu Tip:** Apne project ke data par DSA practice karne se interview mein example dena aasaan hota hai: "main apne todos ko priority se group karta hoon".

### Problem 1: Group todos by priority (hash map)

```js
function groupByPriority(todos) {
  const groups = {};                       // priority -> array
  for (const todo of todos) {
    (groups[todo.priority] ??= []).push(todo);
  }
  return groups;
}
```

Time O(n), space O(n). One pass, each push is O(1).

> **Roman Urdu Tip:** Grouping = hash map. Jab bhi "group by" ya "count by" sunao, foran object ya `Map` socho. Time O(n), aik hi loop.

### Problem 2: Merge two lists sorted by `created_at` (two pointers)

Example: open todos and completed todos, each already sorted oldest first.

```js
function mergeByCreated(a, b) {
  const result = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i].created_at <= b[j].created_at) result.push(a[i++]);
    else result.push(b[j++]);
  }
  while (i < a.length) result.push(a[i++]);
  while (j < b.length) result.push(b[j++]);
  return result;
}
```

Time O(n + m), space O(n + m). ISO strings in UTC compare correctly as strings.

> **Roman Urdu Tip:** Two pointers tab use hote hain jab do sorted lists hon. Dono ke shuru se chalo, chhota wala uthao, pointer aage barhao.

### Problem 3: Smart sort (sorting with a custom comparator)

Same rule as `compareTodos()` in `frontend/src/features/todos/todosSelectors.js`: open first,
then higher priority, then newest.

```js
const WEIGHT = { HIGH: 3, MEDIUM: 2, LOW: 1 };
function smartSort(todos) {
  return [...todos].sort((x, y) =>
    Number(x.is_completed) - Number(y.is_completed)
    || WEIGHT[y.priority] - WEIGHT[x.priority]
    || new Date(y.created_at) - new Date(x.created_at));
}
```

Time O(n log n), space O(n) for the copy. `[...todos]` avoids mutating Redux state.

> **Roman Urdu Tip:** Comparator ka rule: negative = pehla aage, positive = doosra aage. `||` se agla rule tab chalta hai jab pehla barabar (0) ho.

### Problem 4: Most todos created in any 24 hour window (sliding window)

```js
function maxIn24h(todos) {
  const times = todos.map((t) => Date.parse(t.created_at)).sort((a, b) => a - b);
  const DAY = 24 * 60 * 60 * 1000;
  let left = 0, best = 0;
  for (let right = 0; right < times.length; right += 1) {
    while (times[right] - times[left] >= DAY) left += 1;  // shrink window
    best = Math.max(best, right - left + 1);
  }
  return best;
}
```

Time O(n log n) because of the sort, then O(n) for the window. Space O(n).

> **Roman Urdu Tip:** Sliding window: right pointer barhao, condition toote to left barhao. Har item aik dafa andar aur aik dafa bahar, isliye O(n).

### Problem 5: Top K open todos due soonest (top K)

```js
function topKDueSoon(todos, k) {
  return todos
    .filter((t) => !t.is_completed && t.due_at)
    .sort((a, b) => Date.parse(a.due_at) - Date.parse(b.due_at))
    .slice(0, k);
}
```

Time O(n log n), space O(n). For very large n and small k, use a max heap of size k:
O(n log k). Say both in the interview, and say the simple version is fine for small lists.

> **Roman Urdu Tip:** DSA mein pehle brute force bolo, phir optimize karo, phir time aur
> space complexity batao. Interviewer ko soch ka tareeqa chahiye, sirf final code nahi.

---

# 8. STUDY PLAN (7 days, MVC first, then the biggest gaps)

### Day 1: Master the MVC backend (Part A)
- [ ] Read A1 to A4; open every file in `backend/MVC` and explain it out loud
- [ ] Run `npm run dev` in `backend/MVC` and send all 14 Postman requests; read the STEP logs
- [ ] Learn the A5 pitches (30 second and 2 minute) and the 3 MVC STAR stories
- [ ] Do practice task A12.1 #3 (`.trim()` in the Zod title schema) on a practice branch
- [ ] 2 DSA problems: arrays and hash map

> **Roman Urdu Tip:** Pehla din sirf MVC. Jab tak har MVC file bina dekhe samjha na sako,
> agle din par mat jao. Yeh tumhara main project hai, is par poori pakar honi chahiye.

### Day 2: PostgreSQL + Sequelize inside MVC (biggest JD gap)
- [ ] Read A9; draw the MVC `users` and `todos` tables with keys and constraints from memory
- [ ] Write the MVC operations in SQL and Sequelize (A9.3) without looking
- [ ] Run the MVC API with `LOG_SQL=true` and match every SQL line to its Sequelize call
- [ ] Section 13 Priority 5: joins, normalization, ACID, transactions, N+1
- [ ] 2 DSA problems: two pointers

> **Roman Urdu Tip:** Job PostgreSQL + Sequelize maangti hai, aur yeh tumhare MVC mein ab asal
> mein hai. Har Sequelize line ke upar SQL comment parho; yahi kal ka interview jawab hai.

### Day 3: TypeScript and tests inside MVC
- [ ] Section 13 Priority 8: `type` vs `interface`, unions, generics, `unknown` vs `any`
- [ ] A12.3: convert `backend/MVC/src/models/todoModel.js` to TypeScript
- [ ] A12.2: write the 4 Jest tests for `todoModel.js` and run `npm test`
- [ ] Say the honest TypeScript and testing answers (Section 11) out loud 3 times
- [ ] 2 DSA problems: sliding window (redo Longest Substring in JavaScript)

> **Roman Urdu Tip:** Model file mein na Express hai na Firebase, isliye TypeScript aur Jest
> dono ke liye perfect pehli file hai. Chhoti jeet se confidence banta hai.

### Day 4: Node, Express and backend concepts (MVC examples first)
- [ ] A6 and A7: explain `server.js` order, errors and every MVC endpoint without notes
- [ ] A12.1 #1: rate limit `/auth/login` (practice branch)
- [ ] Section 15 (Backend Concepts) fully
- [ ] 2 DSA problems: stack and queue

> **Roman Urdu Tip:** Har backend concept ke liye pehle MVC ki misaal socho, phir DDD ki.
> Interviewer ko aik saaf example chahiye, do adhoore nahi.

### Day 5: JavaScript async + React/Redux internals (weak areas)
- [ ] Section 13 Priority 1 and 2: every trace and prediction question
- [ ] Explain `.unwrap()` with `TodoDashboard.handleAdd`
- [ ] Explain how the frontend reaches the MVC API: `client.js`, `VITE_API_URL`, Bearer token, `requireAuth`
- [ ] 2 DSA problems: binary search

> **Roman Urdu Tip:** Async aur Redux ke output wale sawal kaghaz par solve karo, phir browser
> console mein chala kar check karo. Galat jawab se sab se zyada seekhte hain.

### Day 6: Architecture, OOP, SOLID, Docker, CI, AWS
- [ ] A8: write the MVC service + repository refactor from memory; name each SOLID letter
- [ ] A13: explain "complete a todo" in MVC vs DDD
- [ ] A12.4: Dockerfile for `backend/MVC`; Section 11.4 CI workflow
- [ ] Practise the AWS plan answer (Section 4h) in 60 seconds
- [ ] 2 DSA problems: linked list, recursion

> **Roman Urdu Tip:** Diagram aur refactor kaghaz par banane ki practice karo. Interview mein
> whiteboard par box, arrow aur class likhna aana chahiye.

### Day 7: Mock interview
- [ ] MVC pitch (A5), then the full project pitch (Section 2), recorded
- [ ] A11: 25 MVC questions out loud, then Section 6 (40 project questions)
- [ ] A14 (8 MVC tricks) and Section 14 (20 tricks)
- [ ] One timed 45 minute LeetCode style session (2 easy, 1 medium)
- [ ] One hour before: A15 (MVC cheat sheet), then Section 10

> **Roman Urdu Tip:** Roz kam az kam 2 DSA problems karo, kyunke timed coding assessment
> bhi hoga. Aur roz apni MVC pitch aik dafa bolo; zabaan par chadh jaye to nervous nahi hoge.

---

# 9. GLOSSARY (30 terms)

| # | Term | Simple English | Roman Urdu |
|---|---|---|---|
| 1 | Component | A function that returns UI | UI ka aik tukra jo function se banta hai |
| 2 | Props | Inputs a parent passes to a child | Parent se child ko diya gaya data |
| 3 | State | Data a component owns; change causes re-render | Component ka apna data, badle to screen update |
| 4 | Hook | A `use...` function for React features | React ki khaas functions jaise useState |
| 5 | Re-render | React runs the component again | Component dobara chalna aur UI update hona |
| 6 | Redux store | One object holding shared app state | Poori app ka shared data aik jagah |
| 7 | Slice | Part of the store with its reducers | Store ka aik hissa, jaise auth ya todos |
| 8 | Thunk | Function for async logic before dispatching | Async kaam (API call) karne wala function |
| 9 | Selector | Function that reads or derives state | Store se data nikalne wala function |
| 10 | Immer | Library that lets you "mutate" a draft safely | Copy bana kar safely state change karta hai |
| 11 | Promise | Object for a future value | Aisa wada jo baad mein value dega |
| 12 | Event loop | Mechanism that runs queued callbacks | Line mein lage kaam aik aik karke chalana |
| 13 | Middleware | Function between request and response | Request aur response ke beech ka check point |
| 14 | JWT | Signed token with user claims | Signed pass jo batata hai user kaun hai |
| 15 | Hashing | One way transform of a password | Password ko ulta na honay wala code banana |
| 16 | Salt | Random value added before hashing | Hash se pehle mila random masala |
| 17 | CORS | Browser rule for cross origin requests | Doosri website se request ki ijazat ka rule |
| 18 | REST | Style of APIs using resources and HTTP verbs | URL cheez, method kaam |
| 19 | Status code | Number describing the response result | Response ka nateeja batane wala number |
| 20 | Validation | Checking input is correct | Input sahi hai ya nahi, check karna |
| 21 | Repository | Class that hides database access | Database ke sath baat karne wali class |
| 22 | Domain | Business rules of the app | App ke asal business rules |
| 23 | Dependency injection | Giving an object its dependencies from outside | Zaroori cheezein bahar se dena |
| 24 | Primary key | Unique id of a row | Har row ki unique pehchaan |
| 25 | Foreign key | Column pointing to another table's key | Doosri table se rishta jorne wala column |
| 26 | Index | Structure that speeds up lookups | Kitaab ki fehrist jaisa, jaldi dhoondne ke liye |
| 27 | Transaction | Group of DB steps that all succeed or all fail | Sab kaam hon ya koi bhi na ho |
| 28 | Upsert | Insert, or update if it exists | Nahi hai to daalo, hai to update karo |
| 29 | Idempotency | Repeating gives the same effect | Dobara karne se nateeja wahi rahe |
| 30 | Monolith | One deployable application | Saari app aik hi deploy hone wala hissa |

> **Roman Urdu Tip:** Glossary ke har lafz ko apne project se jor do: "Upsert = mera `save()` method". Is tarah lafz bhi yaad rahega aur example bhi.

---

# 10. ONE PAGE CHEAT SHEET (25 points)

**Read A15 (MVC cheat sheet) first.** This list covers the whole project.

1. TodoFlow = React 18 + Redux Toolkit + Vite + Tailwind; two Express 5 backends: MVC (main,
   PostgreSQL + Sequelize, port 8001, used by the frontend) and DDD (layers, 3 databases, port 8000).
2. Databases: PostgreSQL (raw SQL with `pg`), MongoDB, Firestore; one `DATABASE` switch.
3. Layers: domain (rules) < application (use cases) < infrastructure + presentation.
4. Rules live in `TodoItem`, `TaskTitle` (3 to 120 chars), `ReminderSettings.create()`.
5. Middleware order in `app.js`: cors, json, requestLogger, routers, errorHandler.
6. `/todos` router runs `currentUser` first; owner comes from the token.
7. JWT HS256 claims: `sub`, `email`, `database`, `iat`, `exp`.
8. Passwords: PBKDF2 SHA256, 120k iterations, random salt, `timingSafeEqual`.
9. Errors: always `{ detail }`; 422 shape, 400 rule, 401 auth, 404 not found, 500 unknown.
10. Token lives in memory (`authSession.js`), sent by the Axios interceptor.
11. 401 anywhere triggers `expireSession()` from `main.jsx`.
12. Thunks: `createAsyncThunk`, `rejectWithValue`, pending/fulfilled/rejected in `extraReducers`.
13. `.unwrap()` turns the dispatched thunk result into a Promise that throws on reject.
14. Derived data via `createSelector` (`selectVisibleTodos`, `selectTodoStats`).
15. Local UI state with `useState`; shared data in Redux.
16. Real re-render bug: `onCancel` arrow breaks `ConfirmModal` effect; fix `useCallback`.
17. SQL injection: parameterized `$1, $2` queries.
18. Upsert: `INSERT ... ON CONFLICT (id) DO UPDATE`.
19. Partial index `todos_due_reminders_index` speeds up the scheduler.
20. Missing: FK on `owner_uid`, index `(owner_uid, created_at DESC)`, pagination.
21. Reminders: scheduler + Resend + idempotency key; failures retried next scan.
22. Google link only if Gmail or Workspace; GitHub uses `state` + verified email.
23. **Not used:** TypeScript, AWS, Docker, CI, committed tests, helmet, rate limiting. (Sequelize: used in MVC.)
24. Top improvements: rate limit, async hashing, race fixes, pagination + index, tests + CI.
25. Scale story: stateless API + load balancer, RDS + replicas, cache, worker for scheduler.

> **Roman Urdu Tip:** Interview se aik ghanta pehle sirf yeh list parho, naya kuch mat seekho.
> Pani piyo, pitch aik dafa bolo, aur yaad rakho: "pata nahi, lekin aise dhoondunga" bhi
> achha jawab hai.

---

# 11. JD GAP CLOSING PLAN

Do these upgrades on a **practice branch** (for example `git checkout -b practice/typescript`).
Nothing below has been done yet. Until you do it, it is **DO NOT CLAIM**.

## 11.1 TypeScript (Not used in this project)

**a) Question:** "Do you have professional TypeScript experience?"

**b) Honest answer:** "Not professionally, and this project is JavaScript. I understand types,
interfaces, unions and generics, and I converted part of my project to TypeScript to
practise: the domain layer and the API client, with strict mode on."
(Only say the last sentence after you do 11.1c.)

**c) Upgrade (2 to 3 hours):** add TypeScript to `backend/DDD`, convert `src/domain/todo.js`;
add types to `frontend/src/api/todoApi.js`.

**d) Commands and code:**

```powershell
cd backend\DDD
npm install -D typescript tsx @types/node @types/express
npx tsc --init
```

`backend/DDD/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "allowJs": true,
    "checkJs": false,
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["src", "server.js"]
}
```

```powershell
git mv src/domain/todo.js src/domain/todo.ts
```

Keep imports as `'../domain/todo.js'` (NodeNext style). In `package.json` scripts:
`"dev": "tsx watch server.js"`, `"typecheck": "tsc"`. Then `npm run typecheck`.

> **Roman Urdu Tip:** TypeScript dheere dheere add hota hai: `allowJs: true` se purani JS
> files chalti rehti hain, aur tum aik aik file `.ts` banate jao. Interview mein yehi
> "incremental migration" bolo.

## 11.2 PostgreSQL with Sequelize (now used in the MVC backend; DDD keeps raw SQL)

**a) Question:** "Have you used Sequelize? How do associations and migrations work?"

**b) Honest answer:** "My main backend uses Sequelize: `User` and `Todo` models with
`hasMany`/`belongsTo`, two migrations with a foreign key, CHECK constraints and indexes, and a
transaction with `SELECT ... FOR UPDATE` for completing a todo. My DDD backend uses raw
parameterized SQL with `pg`. I added Sequelize recently on a learning branch, so I have not
used it in production." The MVC code is the real example (A9). The steps below show how to
add the same to the DDD backend as extra practice.

**c) Upgrade (2 to 3 hours):** Sequelize models (Section 4d), one migration, and a
`SequelizeTodoRepository` that implements the same `TodoRepository` contract.

**d) Commands:**

```powershell
cd backend\DDD
npm install sequelize
npm install -D sequelize-cli
```

Because `package.json` has `"type": "module"`, keep Sequelize CLI files as `.cjs`.
Create `backend/DDD/.sequelizerc`:

```js
const path = require('path');
module.exports = {
  config: path.resolve('db', 'config.cjs'),
  'migrations-path': path.resolve('db', 'migrations'),
};
```

`backend/DDD/db/config.cjs`:

```js
require('dotenv').config();
module.exports = { development: { url: process.env.POSTGRESQL_URL, dialect: 'postgres' } };
```

`backend/DDD/db/migrations/20261210000000-todos-owner-fk.cjs`:

```js
module.exports = {
  async up(queryInterface) {
    await queryInterface.addConstraint('todos', {
      fields: ['owner_uid'], type: 'foreign key', name: 'todos_owner_fk',
      references: { table: 'users', field: 'id' }, onDelete: 'CASCADE',
    });
    await queryInterface.addIndex('todos', ['owner_uid', 'created_at'], { name: 'todos_owner_created_idx' });
  },
  async down(queryInterface) {
    await queryInterface.removeIndex('todos', 'todos_owner_created_idx');
    await queryInterface.removeConstraint('todos', 'todos_owner_fk');
  },
};
```

```powershell
npx sequelize-cli db:migrate
npx sequelize-cli db:migrate:undo
```

Run this on a **copy** of your database first (for example a new `todoflow_practice` DB).

> **Roman Urdu Tip:** Migration ka matlab: database ki tabdeeli ko code file mein likhna,
> taa-ke har computer par same tarah chale aur `undo` bhi ho sake. `sync()` jaadu hai,
> migration control hai.

## 11.3 AWS (Not used in this project)

**a) Question:** "What AWS services have you used? How would you deploy this?"

**b) Honest answer:** "I have not deployed this project on AWS yet. My plan is React on S3
with CloudFront, the Express API in Docker on ECS or on EC2 behind a load balancer, PostgreSQL
on RDS, secrets in Secrets Manager, and logs in CloudWatch. My config already comes only from
environment variables, so it is ready for that."

**c) Upgrade (3 hours, AWS free tier):** EC2 + RDS + S3 manual deploy.

**d) Steps:**

1. RDS: create PostgreSQL, free tier template, `db.t3.micro` or `db.t4g.micro`, no public access.
2. EC2: launch Ubuntu `t2.micro`/`t3.micro`; security group: SSH 22 from your IP, HTTP 80.
   Allow the EC2 security group in the RDS security group on port 5432.
3. On EC2:

```bash
sudo apt update && sudo apt install -y git
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt install -y nodejs
git clone https://github.com/khawarrustam/Cloudpacer-Internship.git
cd Cloudpacer-Internship/backend/DDD && git checkout feature/node-express-backend
npm ci --omit=dev
cp .env.example .env    # then edit: DATABASE=postgresql, POSTGRESQL_URL=<RDS url>, secrets
sudo npm install -g pm2 && pm2 start server.js --name todoflow-api
```

4. Frontend: set `VITE_API_URL` to the API URL, `npm run build`, upload `frontend/dist` to an
   S3 bucket, put CloudFront in front.
5. Set `CORS_ORIGINS` to the CloudFront URL. Delete everything after practice to avoid cost.

> **Roman Urdu Tip:** AWS ke chaar naam pakke yaad rakho: EC2 (server), RDS (database),
> S3 (files), CloudFront (CDN). In ka kaam aik line mein bolna aana chahiye.

## 11.4 Docker and CI/CD (Not used in this project)

**a) Question:** "Have you used Docker or set up CI/CD?"

**b) Honest answer:** "Not in this project yet. I wrote a Dockerfile for the API and a GitHub
Actions workflow that lints, builds and tests on every push." (after 11.4c)

**c) Upgrade (1 to 2 hours).**

**d) Code:** `backend/DDD/Dockerfile`

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY server.js ./
COPY src ./src
ENV BACKEND_HOST=0.0.0.0
EXPOSE 8000
CMD ["node", "server.js"]
```

`backend/DDD/.dockerignore`:

```text
node_modules
.env
serviceAccountKey.json
```

```powershell
docker build -t todoflow-api backend\DDD
docker run --env-file backend\DDD\.env -e BACKEND_HOST=0.0.0.0 -p 8000:8000 todoflow-api
```

`.github/workflows/ci.yml`:

```yaml
name: CI
on: [push, pull_request]
jobs:
  frontend:
    runs-on: ubuntu-latest
    defaults: { run: { working-directory: frontend } }
    env:
      VITE_API_URL: http://127.0.0.1:8001
      VITE_DEV_HOST: 127.0.0.1
      VITE_DEV_PORT: "5173"
      VITE_STRICT_PORT: "true"
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: npm run lint
      - run: npm run build
  backend:
    runs-on: ubuntu-latest
    defaults: { run: { working-directory: backend/DDD } }
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: node --check server.js
      - run: npm test --if-present
```

Note: `frontend/vite.config.js` throws if `VITE_DEV_HOST`, `VITE_DEV_PORT` or
`VITE_STRICT_PORT` are missing, even for `npm run build`. That is why CI sets them.

> **Roman Urdu Tip:** CI ka matlab: har push par robot tumhara code check karta hai (lint,
> build, test). Agar fail ho to merge nahi. Yeh team mein "standards enforce" karne ka asal tareeqa hai.

## 11.5 Testing (Not used in this project)

**a) Question:** "How do you test your code?"

**b) Honest answer:** "This branch has no automated tests yet; I tested with Postman
collections in `postman/`. I am adding Jest unit tests for the domain rules and Supertest
tests for routes."

**c) and d):**

```powershell
cd backend\DDD
npm install -D jest supertest
```

In `package.json`: `"test": "node --experimental-vm-modules node_modules/jest/bin/jest.js"`
(needed because the project uses ES modules). Put the tests from Section 4i in
`backend/DDD/test/`. Run `npm test`.

> **Roman Urdu Tip:** ES modules ke sath Jest ko `--experimental-vm-modules` flag chahiye. Yeh chhoti si baat batao to lagta hai tumne asal mein chalaya hai.

## 11.6 Microservices (Partial: concepts only)

**a) Question:** "Have you worked with microservices? How would you split your app?"

**b) Honest answer:** "Not in production. My app is a modular monolith. As practice I split
the reminder scheduler into its own worker process, which is the first step toward a
notification service."

**c) Upgrade (1 to 2 hours):** run the reminder scheduler as a separate process.

**d) Code:** new `backend/DDD/worker.js`

```js
import { getSettings } from './src/config.js';
import { createRepositories } from './src/infrastructure/repositoryFactory.js';
import { ReminderService } from './src/application/reminderService.js';
import { ReminderScheduler } from './src/infrastructure/reminderScheduler.js';
import { ResendEmailSender } from './src/infrastructure/resendEmailSender.js';

const settings = getSettings();
const { todoRepository, close } = await createRepositories(settings);
const scheduler = new ReminderScheduler({
  service: new ReminderService({
    repository: todoRepository,
    emailSender: new ResendEmailSender({ apiKey: settings.resendApiKey, sender: settings.reminderEmailFrom }),
    batchSize: settings.reminderBatchSize,
  }),
  intervalSeconds: settings.reminderScanIntervalSeconds,
});
await scheduler.start();
process.on('SIGTERM', async () => { scheduler.shutdown(); await close(); process.exit(0); });
```

Then make `server.js` skip `scheduler.start()` when `RUN_SCHEDULER=false`. Run API and worker
in two terminals. You now have two deployable processes.

> **Roman Urdu Tip:** Scheduler ko alag process banana microservices ki taraf pehla chhota qadam hai. Poora system todne ki zaroorat nahi, aik hissa nikalo.

## 11.7 Git workflows and agile (Partial)

**a) Question:** "Describe your Git workflow and agile experience."

**b) Honest answer:** "I work on feature branches, commit small focused changes with clear
messages, and keep secrets out with `.gitignore`. I have not worked in formal sprints in a
team yet; I know the cycle: planning, daily stand up, review, retrospective."

**c) Upgrade:** open a pull request from a practice branch to your own `main`, write a
description, and review it yourself using the checklist in Section 12.

> **Roman Urdu Tip:** Agile ke 4 rituals yaad karo: sprint planning (kaam chunna), daily
> stand up (kal kya kiya, aaj kya karunga, kya rukawat hai), review (demo), retro (kya behtar karein).

---

# 12. RESPONSIBILITY QUESTIONS

## 12.1 Responsibility 5: Clean, documented code

1. **[Basic] How do you keep code clean?** Small functions, one job per layer, clear names
   (`TodoService.complete`), comments that explain *why* (What/When/How style), ESLint.
2. **[Medium] Show a clean boundary in your code.** `todoController.js` only maps HTTP to
   `todoService` and maps errors to status codes; no SQL there.
3. **[Medium] How do you document an API?** Endpoint tables in `backend/DDD/README.md`,
   Postman collections. Next step: OpenAPI with Swagger UI.
4. **[Hard] Where is your code not clean, honestly?** MVC `todoController.js` repeats long log
   blocks and mixes database calls with HTTP; I kept it on purpose to compare with DDD.
5. **[Medium] How do you name things?** Domain words from the business: `TaskTitle`,
   `ReminderSettings`, `markReminderSent`, not `data1` or `helper`.

> **Roman Urdu Tip:** Clean code ka asaan test: kya koi naya developer file khol kar 2 minute mein samajh sakta hai? Naam, chhote functions aur "kyun" wale comments is mein madad karte hain.

## 12.2 Responsibility 6: Code review

1. **[Basic] What do you check in a code review?** Correctness, security, edge cases, tests,
   naming, layer rules, performance, and that secrets are not committed.
2. **[Medium] How do you give feedback?** Specific, kind, with a reason and a suggestion:
   "This read then write can race; could we use a conditional update?"
3. **[Medium] How do you receive feedback?** Ask questions, accept good points, explain my
   reasoning when I disagree, and change code, not defend ego.
4. **[Hard] How do you enforce standards automatically?** ESLint (`frontend/eslint.config.js`)
   plus CI that blocks merges on lint, type or test failure.
5. **[Hard] Review one of your files.** See below.

> **Roman Urdu Tip:** Review mein insaan par nahi, code par baat karo: "yeh line race kar sakti hai", na ke "tumne galat likha". Har comment ke sath hal bhi do.

### Live review: `backend/DDD/src/infrastructure/firestore/authRepository.js`, `signup()`

**Before (real code):**

```js
async signup(email, password, name) {
  const cleanEmail = new EmailAddress(email).value;
  PasswordPolicy.validateForSignup(password);
  const cleanName = new DisplayName(name).value;
  let uid;
  try {
    if (await this.#findUser(cleanEmail)) {
      throw new ValidationException('This email is already registered in Firestore.');
    }
    uid = randomUUID();
    await this.#saveUser({ uid, email: cleanEmail, display_name: cleanName,
      password_hash: this.security.hashPassword(password) });
  } catch (error) { ... }
}
```

**Senior review comments:**

1. **Race condition (High):** check then write is not atomic. Two concurrent signups both
   pass `#findUser`, and the second `PATCH` to the same document overwrites the first account.
2. **Blocking (Medium):** `hashPassword()` uses `pbkdf2Sync` and runs inside the request.
3. **Good:** email normalized by the `EmailAddress` value object; password never stored plain;
   unexpected errors logged without secrets and replaced by a safe message.

**After (proposed):**

```js
async signup(email, password, name) {
  const cleanEmail = new EmailAddress(email).value;
  PasswordPolicy.validateForSignup(password);
  const cleanName = new DisplayName(name).value;
  const uid = randomUUID();
  const passwordHash = await this.security.hashPassword(password);   // async version
  const response = await this.client.request(
    'PATCH',
    `${this.#userUrl(cleanEmail)}?currentDocument.exists=false`,      // create only
    { json: toDocument({ uid, email: cleanEmail, display_name: cleanName, password_hash: passwordHash }) },
  );
  if (response.status === 400 || response.status === 409) {
    throw new ValidationException('This email is already registered in Firestore.');
  }
  await raiseForStatus(response);
  return userData(uid, cleanEmail, this.security.createToken(uid, cleanEmail));
}
```

The database itself now guarantees one account per email, and the extra read is gone.

> **Roman Urdu Tip:** Live review mein pehle achhi cheez batao, phir masla, phir fix. Yeh senior engineer ka tareeqa hai aur interviewer ko bohat pasand aata hai.

## 12.3 Responsibility 7: Troubleshooting and performance

1. **[Basic] The UI shows "Unable to connect to the server". What do you check?** Is the
   backend running on `VITE_API_URL`? Network tab: status, CORS error, URL. That message is
   the fallback in `fetchTodos` in `todosSlice.js`.
2. **[Medium] An endpoint is slow. Steps?** Measure (my `requestLogger` prints duration per
   request), find whether it is DB or CPU, run `EXPLAIN ANALYZE`, add an index or pagination,
   check for sync work like `pbkdf2Sync`.
3. **[Medium] How do you avoid unnecessary React renders?** Memoized selectors with
   `createSelector`, per item status maps, and `useCallback`/`React.memo` only where the
   Profiler shows a problem.
4. **[Hard] Login takes long under load. Why?** `pbkdf2Sync` blocks the single JS thread, so
   logins queue behind each other. Use async `pbkdf2`.
5. **[Hard] Memory grows when a user has many todos. Why?** `GET /todos` returns all rows and
   Firestore `getByOwner()` loads every page. Add pagination and a limit.

> **Roman Urdu Tip:** Troubleshooting ka order: pehle measure, phir andaza. `requestLogger` ki duration dekho, phir decide karo ke database slow hai ya code.

## 12.4 Responsibility 8: Architecture and microservices

1. **[Basic] Describe your architecture.** Modular monolith in four DDD layers with ports and
   adapters for three databases.
2. **[Medium] Why are boundaries useful before microservices?** Services can only be split
   along clear boundaries; my auth, todo and reminder code already have separate services
   and repositories.
3. **[Medium] What would be your first service?** Notification (reminders), see Section 4g.
4. **[Hard] How do services authenticate each other and users?** Gateway verifies the user
   JWT (RS256 public key); internal calls use service tokens or mTLS.
5. **[Hard] When would you NOT move to microservices?** Small team, low traffic, unclear
   domain boundaries, or no DevOps capacity. That describes this project today.

> **Roman Urdu Tip:** Microservices kab NAHI chahiye, yeh batana bhi utna hi zaroori hai. Chhoti team aur kam traffic ke liye monolith behtar hai.

## 12.5 Responsibility 10: Git and agile

1. **[Basic] Merge vs rebase?** Merge keeps history with a merge commit; rebase replays commits
   on top for a straight line. Never rebase shared branches.
2. **[Medium] What makes a good commit message?** Imperative, specific, one topic, like
   "Replace custom auth tokens with standard JWT" (`bdda24d`).
3. **[Medium] How do you resolve a merge conflict?** Pull latest, open conflict markers,
   keep the correct combination, run lint and tests, commit.
4. **[Medium] What is in your `.gitignore` and why?** `.env`, `*serviceAccountKey.json`,
   `node_modules/`, `dist/`, logs: secrets and generated files do not belong in Git.
5. **[Hard] Describe a sprint.** Planning picks stories with estimates; daily 15 minute stand
   up; work in branches with pull requests and reviews; demo in sprint review; retrospective
   lists what to keep and change. I have not done this in a team yet.

> **Roman Urdu Tip:** Behavioural sawalon mein "main" bolo, "hum" nahi, aur real example do.
> Jahan team experience nahi, wahan seedha bolo "abhi tak team mein nahi kiya, lekin process
> yeh hai aur main apne project mein aise follow karta hoon".

---

# 13. MY PERSONAL WEAKNESS RECOVERY GUIDE

Goal: move from "I know the definition" to "I know how it works, why we use it, what happens
when it fails, and where I used it". Every topic uses the same template:

**Likely misunderstanding, Correct concept, Analogy, Code and file paths, Execution trace
question, Debugging scenario, 3 questions (Basic, Medium, Hard) with model answers, Exercise.**

---

## Priority 1: JavaScript execution and asynchronous programming

### 1.1 Promises and their states

* **Likely misunderstanding:** "A Promise is the value." / "`.then` runs immediately."
* **Correct concept:** A Promise is an object that *represents* a future result. It starts
  **pending**, then becomes **fulfilled** (with a value) or **rejected** (with a reason), and
  then never changes. `.then` callbacks always run later, as **microtasks**, even if the
  Promise is already settled.
* **Why it exists:** network and database calls take time; Promises let code continue and
  react when the result arrives, without nested callbacks.
* **Analogy:** a restaurant token. You get the token (pending) right away. Later it is
  called for food (fulfilled) or "sorry, finished" (rejected). The token is not the food.
* **Where in my project:** `apiClient.get('/todos')` in `frontend/src/api/todoApi.js` returns
  a Promise; `pool.query(...)` in `backend/DDD/src/infrastructure/postgresql/todoRepository.js`
  returns a Promise.

```js
// frontend/src/api/todoApi.js
async getAll() {
  const response = await apiClient.get('/todos'); // Promise -> response object
  return response.data;                           // async fn wraps this in a Promise
},
```

* **Execution trace:** `todoApi.getAll()` is called. (1) `apiClient.get` starts the HTTP
  request and returns a pending Promise. (2) `await` pauses `getAll` and returns a pending
  Promise to the caller. (3) The browser finishes the request; Axios fulfills its Promise.
  (4) A microtask resumes `getAll` with `response`. (5) `return response.data` fulfills the
  Promise that the caller holds.
* **If removed or done wrong:** forgetting `await` gives `response` as a Promise, so
  `response.data` is `undefined` and the list is empty with no error.
* **Real world:** every fetch, DB call and file read in Node.
* **Interview ready answer:** "A Promise is a placeholder for an async result with three
  states. In my `todoApi.getAll()`, Axios returns a Promise; I await it, and since the function
  is async, the caller gets a Promise of the todo array."

**Console prediction 1**

```js
console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');
```

Answer: `A D C B`. Sync code first (A, D). Then microtasks (C). Then macrotasks (B).

**Console prediction 2**

```js
const p = new Promise((resolve) => { console.log(1); resolve(2); console.log(3); });
p.then((v) => console.log(v));
console.log(4);
```

Answer: `1 3 4 2`. The executor runs synchronously; `resolve` does not stop it; `.then` runs later.

**Tricky follow ups**

1. *"Can a Promise be resolved twice?"* No. The first `resolve` or `reject` wins; later calls
   are ignored.
2. *"If a Promise rejects and nobody handles it?"* You get an "unhandled rejection" warning;
   in Node it can crash the process. My Express 5 handlers are safe because Express catches
   rejected handler Promises and calls `errorHandler`.

| Beginner answer | Strong engineering answer |
|---|---|
| "Promise is for async code." | "A Promise is a state machine (pending, fulfilled, rejected) whose callbacks run as microtasks. I return Promises from repositories so services can `await` them, and Express 5 routes rejections to my error middleware." |

> **Roman Urdu Tip:** Promise = token, value nahi. `.then` hamesha baad mein chalta hai,
> chahe Promise pehle se resolve ho. Output wale sawal mein pehle saara sync code likho,
> phir microtasks, phir setTimeout.

**Exercise:** In browser DevTools Console, paste prediction 2 and confirm `1 3 4 2`. Then add
`resolve(5)` after `resolve(2)` and confirm only `2` prints.

---

### 1.2 `async` and `await` internally

* **Likely misunderstanding:** "`await` stops the whole program." / "`async` returns the value."
* **Correct concept:** `async` makes a function always return a Promise. `await x` pauses
  **only that function**, registers the rest as a continuation, and returns control to the
  caller. When `x` settles, the continuation runs as a microtask. If `x` rejects, `await`
  **throws** at that line, so `try/catch` works.
* **Analogy:** you put a kettle on and leave the kitchen to answer the door. You come back
  when it whistles. The house did not freeze.
* **Where in my project:**

```js
// frontend/src/components/TodoDashboard.jsx
const handleComplete = async (id) => {
  try {
    await dispatch(completeTodo(id)).unwrap();
    toast.success('Task completed.');
  } catch (requestError) {
    toast.error(requestError);
  }
};
```

* **Execution trace (click "complete"):** (1) `handleComplete(id)` starts; it already returned
  a pending Promise to React's event handler. (2) `dispatch(completeTodo(id))` runs the thunk;
  `completeTodo.pending` is dispatched synchronously, so the spinner appears. (3) `await`
  pauses `handleComplete`. (4) Browser stays responsive. (5) HTTP response arrives; thunk
  dispatches `fulfilled`. (6) `.unwrap()` Promise fulfills; `handleComplete` resumes and shows
  the toast. If the server returned 400, `.unwrap()` rejects, `await` throws, `catch` runs.
* **Returning a Promise vs its value:** inside an async function, `return promise` and
  `return await promise` give the caller the same final value. The difference: only
  `return await` inside a `try` lets your `catch` handle the rejection.

```js
async function a() { try { return fails(); } catch { return 'caught'; } }       // NOT caught here
async function b() { try { return await fails(); } catch { return 'caught'; } } // caught
```

**Console prediction 1**

```js
async function f() { console.log(1); await null; console.log(2); }
console.log(0); f(); console.log(3);
```

Answer: `0 1 3 2`. Code before the first `await` runs synchronously.

**Console prediction 2**

```js
async function g() { return 5; }
console.log(g());
g().then(console.log);
```

Answer: first `Promise { 5 }` (a Promise object), then `5`.

**Tricky follow ups**

1. *"Is `await` in a `forEach` awaited?"* No, `forEach` ignores returned Promises. My
   `ReminderService.processDue()` uses `for...of` so emails are sent one by one.
2. *"How do you run two awaits in parallel?"* `await Promise.all([a(), b()])`. Use it only
   when the tasks are independent.

| Beginner answer | Strong engineering answer |
|---|---|
| "await waits for the result." | "await suspends only the current async function and resumes it as a microtask; a rejected Promise becomes a thrown error at that line, which is why my `handleComplete` can use try/catch around `dispatch(...).unwrap()`." |

> **Roman Urdu Tip:** `await` sirf apne function ko rokta hai, poori app ko nahi. Aur
> `async` function hamesha Promise wapas karta hai, chahe tum `return 5` likho.

**Exercise:** Add `console.log('before')`, `console.log('after')` around the `await` in
`handleComplete` and a `console.log('render')` in `TodoDashboard`, then click complete and
write down the order you see. (Revert after.)

---

### 1.3 `try/catch` with async errors

* **Likely misunderstanding:** "`try/catch` catches errors from Promises even without `await`."
* **Correct concept:** `try/catch` catches only errors thrown while the `try` block runs. A
  Promise that rejects later is caught only if you `await` it inside the `try` (or use
  `.catch`).
* **Analogy:** a safety net is only useful while you are above it. If you jump after the net
  is removed, it does not help.
* **Where in my project:** `createAsyncThunk` bodies in `todosSlice.js` use
  `try { return await todoApi.create(todoData); } catch (error) { return rejectWithValue(...) }`.
  The `await` is essential: without it the rejection would escape the `try`.
* **Debugging scenario:** "Errors show as `Uncaught (in promise)` in the console and the toast
  never appears." Cause: a missing `await` before a call inside `try`. Fix: add `await` or a
  `.catch`.
* **Questions:**
  1. **[Basic]** *What does `catch` receive in `TodoDashboard.handleComplete`?* The value from
     `rejectWithValue`, which is a string like `'Failed to complete todo'` or the backend
     `detail`.
  2. **[Medium]** *Why does `AddTodoForm.handleSubmit` use `requestError?.message || String(requestError)`?*
     Because `.unwrap()` rejects with the `rejectWithValue` payload (a string), not an `Error`;
     strings have no `.message`, so it falls back to `String(...)`.
  3. **[Hard]** *Where do backend async errors go?* Express 5 catches a rejected Promise from
     an async route handler and passes it to `errorHandler.js`, which returns `{ detail }`.

> **Roman Urdu Tip:** try/catch ke andar `await` lagao, warna error "baad mein" aata hai aur
> catch tab tak khatam ho chuka hota hai.

---

### 1.4 Event loop, call stack, microtasks, macrotasks

* **Likely misunderstanding:** "`setTimeout(fn, 0)` runs immediately." / "Node is multi threaded for my code."
* **Correct concept:**
  1. **Call stack**: where functions run. One at a time.
  2. When the stack is empty, the event loop runs **all microtasks** (Promise callbacks,
     `await` continuations, `queueMicrotask`).
  3. Then it takes **one macrotask** (timer, I/O callback, UI event), then microtasks again.
  4. In Node, I/O (database sockets, HTTP) is handled by the OS and libuv; only your
     JavaScript is single threaded. CPU heavy work like `pbkdf2Sync` blocks everything.
* **Analogy:** one cashier (call stack). VIP queue (microtasks) is always emptied before the
  normal queue (macrotasks) gets the next customer.
* **Where in my project:** `ReminderScheduler.start()` uses `setInterval` (macrotask) in
  `backend/DDD/src/infrastructure/reminderScheduler.js`; `Toast.jsx` uses `window.setTimeout`
  to remove toasts after 3.5 seconds; `security.js` `pbkdf2Sync` blocks the loop.
* **Execution trace question:** In `ReminderScheduler`, `#processReminders()` sets
  `this.running = true` and awaits `processDue()`. If the next `setInterval` tick fires
  during that await, what happens? Answer: the tick callback runs (the stack is free during
  the await), sees `this.running === true`, and returns. That is how scans never overlap.
* **Debugging scenario:** "Under load, all API requests become slow when users log in."
  Cause: `pbkdf2Sync` holds the call stack. Fix: async `pbkdf2` uses libuv's thread pool.
* **Questions:**
  1. **[Basic]** *setTimeout vs Promise.then order?* Promise.then first (microtask).
  2. **[Medium]** *How does Node serve 100 requests at once with one thread?* While request A
     awaits the database, the stack is free, so request B's code runs. I/O waits overlap; only
     JavaScript execution is serialized.
  3. **[Hard]** *Why could a huge `.sort()` in a request handler hurt other users?* It is CPU
     work on the main thread; no other callback runs until it finishes. Move it to the
     database (`ORDER BY`), paginate, or use a worker thread.

| Beginner answer | Strong engineering answer |
|---|---|
| "JS is single threaded and async." | "My code runs on one call stack; I/O is offloaded to libuv; after each macrotask the microtask queue is drained. That is why `pbkdf2Sync` in my `security.js` blocks all requests, while `pool.query` does not." |

> **Roman Urdu Tip:** Yaad rakho: Sync, phir Microtask (Promise), phir Macrotask (setTimeout).
> "S M M" order. Aur Node mein database ka intezar thread block nahi karta, lekin heavy
> calculation karta hai.

---

### 1.5 Redux Thunk and `createAsyncThunk`

* **Likely misunderstanding:** "Reducers can call APIs." / "Thunk is a special Redux feature that returns data."
* **Correct concept:** Reducers must be pure and synchronous. A **thunk** is a function
  dispatched instead of a plain action; the thunk middleware (included by `configureStore`)
  calls it with `dispatch` and `getState`. `createAsyncThunk` builds a thunk that:
  1. dispatches `pending` right away,
  2. runs your async payload creator,
  3. dispatches `fulfilled` with the returned value, or `rejected` with the error or the
     `rejectWithValue` payload,
  4. returns a Promise that **always fulfills** with that final action (it never rejects).
* **Analogy:** a waiter (thunk) goes to the kitchen (API) and then tells the manager (reducer)
  what happened. The manager only writes things down, never cooks.
* **Where in my project:** `fetchTodos`, `createTodo`, `completeTodo`, `deleteTodo` in
  `frontend/src/features/todos/todosSlice.js`; `loginUser`, `signupUser`, `googleLoginUser`,
  `githubLoginUser` in `frontend/src/features/auth/authSlice.js`.

```js
// frontend/src/features/todos/todosSlice.js
export const fetchTodos = createAsyncThunk(
  'todos/fetchTodos',
  async (_, { rejectWithValue }) => {
    try { return await todoApi.getAll(); }
    catch (error) { return rejectWithValue(getTodoErrorMessage(error, 'Unable to connect...')); }
  },
  { condition: (_, { getState }) => getState().todos.fetchStatus !== 'loading' },
);
```

* **Execution trace (`dispatch(fetchTodos())`):** (1) `condition` checks status; if already
  loading, nothing is dispatched (prevents double fetch). (2) `todos/fetchTodos/pending`:
  reducer sets `fetchStatus = 'loading'`. (3) `todoApi.getAll()` runs. (4a) Success:
  `todos/fetchTodos/fulfilled` with the array; reducer sets `items`. (4b) Failure:
  `todos/fetchTodos/rejected` with `action.payload` = message; reducer sets `fetchError`.
* **If the API fails:** the UI does not crash. `TodoListPanel` shows "Could not load tasks."
  with the message and a "Try again" button that dispatches `fetchTodos()` again.

> **Roman Urdu Tip:** Thunk = API call wala function. Reducer = sirf state likhne wala. Thunk
> teen actions bhejta hai: pending (shuru), fulfilled (kamyab), rejected (nakaam).

---

### 1.6 `.unwrap()`: what it is and what happens without it

* **Likely misunderstanding:** "`.unwrap()` converts the thunk into a Promise." / "Without
  unwrap, errors are thrown."
* **Correct concept:**
  1. `dispatch(createTodo(x))` **already returns a Promise** (from the thunk middleware).
  2. That Promise **always fulfills**, with either the fulfilled action or the rejected action.
     So `await dispatch(createTodo(x))` never throws, even if the server returned 400.
  3. Redux Toolkit attaches an `.unwrap()` method to that Promise. `.unwrap()` returns a
     **new** Promise that fulfills with `action.payload` on success, or **rejects** with the
     `rejectWithValue` payload (or the serialized error) on failure.
  4. So `.unwrap()` does not create a Promise from nothing; it converts "always fulfilled with
     an action" into "fulfilled with data or rejected with the error".
* **Analogy:** a sealed envelope always arrives (dispatch Promise). `.unwrap()` opens it: if
  it contains a cheque, you get money; if it contains a rejection letter, it raises an alarm.
* **Where in my project:**

```js
// frontend/src/components/TodoDashboard.jsx
const handleAdd = async (newTodo) => {
  await dispatch(createTodo(newTodo)).unwrap();  // throws if the server rejected
  toast.success('Task added.');
};
// frontend/src/App.jsx
const runAuthAction = async (action) => {
  try { await dispatch(action).unwrap(); return { success: true }; }
  catch (error) { return { success: false, error }; }
};
```

* **What happens without `.unwrap()` in `handleAdd`:** a 422 or 400 from the server would
  still let the code continue, so the user sees **"Task added."** even though nothing was
  saved, and `AddTodoForm` would clear the form. That is a real bug `.unwrap()` prevents.
* **Why it is optional:** when the component does not care about the result (for example
  `dispatch(fetchTodos())` in the `useEffect`), you do not need it, because reducers already
  store errors in `fetchError` for the UI.
* **Execution trace question:** Server returns 400 for `createTodo`. List what runs.
  Answer: `pending` reducer sets `createStatus='loading'`; API throws; payload creator returns
  `rejectWithValue('...detail...')`; `rejected` reducer sets `createStatus='failed'`; dispatch
  Promise fulfills with the rejected action; `.unwrap()` rejects with the string; `handleAdd`
  throws; `AddTodoForm` `catch` sets `errors.submit`.
* **Debugging scenario:** "The toast says success but the todo does not appear." Check: is
  `.unwrap()` missing? Look in Redux DevTools for `todos/createTodo/rejected`.

**Console prediction 1** (no unwrap)

```js
const result = await dispatch(createTodo({ title: 'ab' })); // server returns 422
console.log(result.type);
```

Answer: `todos/createTodo/rejected`. No exception is thrown.

**Console prediction 2** (with unwrap)

```js
try { await dispatch(createTodo({ title: 'ab' })).unwrap(); console.log('ok'); }
catch (e) { console.log('caught', e); }
```

Answer: `caught title: Too small: ...` (the `detail` string from the 422).

**Tricky follow ups**

1. *"Does `.unwrap()` run the reducers?"* No. Reducers already ran when the actions were
   dispatched. `.unwrap()` only changes what *your* `await` receives.
2. *"What if `condition` returns false (fetch already loading) and you call `.unwrap()`?"*
   The thunk is skipped; the returned Promise resolves to a rejected action with a
   `ConditionError`, so `.unwrap()` would reject. That is why my `useEffect` does not unwrap
   `fetchTodos()`.

| Beginner answer | Strong engineering answer |
|---|---|
| "unwrap gives you the data." | "dispatching an async thunk returns a Promise that always resolves to the final action; `.unwrap()` turns that into a Promise of the payload that rejects on failure, so components can use try/catch. Without it, my `handleAdd` would show 'Task added.' on a failed request." |

> **Roman Urdu Tip:** `dispatch` pehle se Promise deta hai, lekin woh kabhi fail nahi hota.
> `.unwrap()` asal nateeja nikalta hai: kamyab ho to data, nakaam ho to error throw. Jahan
> success toast dikhana hai, wahan `.unwrap()` zaroori hai.

**Exercise:** Temporarily remove `.unwrap()` from `handleAdd`, stop the backend, add a task,
and watch the wrong success toast. Put `.unwrap()` back.

---

## Priority 2: React and Redux internals

### 2.1 Local state vs global state, and when Redux is unnecessary

* **Likely misunderstanding:** "Use Redux for everything" or "Redux is always needed."
* **Correct concept:** Local state belongs to one component (form inputs). Global state is
  needed by many distant components (logged in user, todo list). Redux is unnecessary for
  small apps, single screen forms, or data used in one place.
* **Analogy:** your pocket (local) vs a family notice board (global).
* **In my project:** local: `AuthForm` (`email`, `password`, `isLogin`), `AddTodoForm`
  (`title`, `dueAt`, ...), `TodoDashboard` (`deleteTarget`). Global: `auth`, `todos`,
  `taskView` slices in `frontend/src/app/store.js`.
* **Questions:**
  1. **[Basic]** *Why is `deleteTarget` local?* Only the dashboard and its modal use it.
  2. **[Medium]** *Why is `taskView` (filter, query, sort) global?* Selectors in
     `todosSelectors.js` combine it with `todos.items`; keeping it in Redux lets
     `selectVisibleTodos` memoize on it. It could be local too; it is a design choice.
  3. **[Hard]** *When would you remove Redux from this app?* If only `App` needed the user
     and the list lived in one component, Context + `useReducer` or a data library like RTK
     Query / React Query would be simpler.

> **Roman Urdu Tip:** Sawal poocho: "kitne components ko yeh data chahiye?" Aik ko: local
> state. Bohat saaron ko: Redux ya Context.

### 2.2 Redux vs Context API vs Redux Toolkit

* **Correct concept:** Context passes a value down the tree without props; every consumer
  re-renders when the value changes, and it has no built in async or DevTools. Redux is a
  predictable store with actions, reducers, middleware and DevTools; components subscribe to
  slices with `useSelector` and re-render only when their selected value changes. Redux
  Toolkit is the official modern way to write Redux: `configureStore`, `createSlice`,
  `createAsyncThunk`, Immer, less boilerplate.
* **In my project:** RTK in `store.js`, slices in `features/`. Context is not used directly
  (React Redux's `Provider` in `main.jsx` uses Context internally to pass the store).
* **Question [Medium]:** *Why not Context for todos?* With Context, changing the search query
  would re-render every consumer of the context; with `useSelector`, each component re-renders
  only if its selected value changed.

> **Roman Urdu Tip:** Context = data neeche pohanchane ka rasta. Redux = poora system (actions, reducers, DevTools). Chhoti cheez ke liye Context, bari shared state ke liye Redux.

### 2.3 Store, action, reducer, dispatch, payload

```text
UI event -> dispatch(action {type, payload}) -> reducer(state, action) -> new state
        -> useSelector values change -> component re-renders
```

* **In my project:** `dispatch(queryChanged(value))` in `TodoDashboard.jsx` sends
  `{ type: 'taskView/queryChanged', payload: 'milk' }`; `taskViewSlice.js` reducer
  `queryChanged(state, action) { state.query = action.payload; }`.
* **`configureStore()`** combines reducers, adds thunk middleware, enables DevTools and dev
  checks. **`createSlice()`** generates action creators and the reducer from one object.
* **`extraReducers`** handles actions not created by this slice: thunk results and actions
  from other slices, like `.addCase(loggedOut, () => initialState)` in `todosSlice.js`, which
  clears todos on logout.

> **Roman Urdu Tip:** Action = kya hua (khabar). Reducer = us khabar par state kaise badle.
> Dispatch = khabar bhejna. Payload = khabar ke sath data.

### 2.4 Immutability and Immer

* **Likely misunderstanding:** "`state.items.push()` mutates, so it is wrong everywhere."
* **Correct concept:** React and Redux detect changes by **reference** (`old !== new`). If you
  mutate an object directly, the reference stays the same and the UI may not update.
  Inside `createSlice` reducers, Immer gives you a draft; your "mutations" are recorded and a
  new immutable object is produced. Outside reducers, never mutate.
* **In my project:** `state.items.push(action.payload)` in `createTodo.fulfilled` and
  `items[todoIndex] = updatedTodo` in `replaceTodo()` are safe (Immer). `selectVisibleTodos`
  uses `[...todos].sort(...)` because `sort` mutates and selectors must not change state.
* **Debugging scenario:** "I sorted `todos` directly in a component and Redux warned about
  mutation, and the list order changed in the store." Fix: copy first (`[...todos]`).
* **Question [Hard]:** *Why does returning `initialState` work in `.addCase(loggedOut, () => initialState)`?*
  Returning a value from an Immer reducer replaces the state completely; you either mutate the
  draft or return a new state, not both.

> **Roman Urdu Tip:** Immer ek "photocopy" deta hai. Tum photocopy par likhte ho, Immer nayi
> saaf copy bana deta hai. Reducer ke bahar asli state par kabhi mat likho.

### 2.5 Rendering, re-rendering and infinite loops

* **Correct concept:** A component re-renders when its state changes, its parent re-renders,
  or a subscribed `useSelector` value changes (compared with `===`). Rendering is calling the
  function; React then updates only changed DOM parts.
* **Why state changes trigger re-renders:** `setState` tells React the output may differ, so
  React schedules the component to run again with the new value.
* **Infinite loop causes:** calling `setState` during render, or an effect that updates its own
  dependency every time.

```js
// BAD (infinite): new array each render, effect sets state each run
useEffect(() => { setItems([...items]); }, [items]);
// My guard in TodoDashboard.jsx:
useEffect(() => { if (fetchStatus === 'idle') dispatch(fetchTodos()); }, [dispatch, fetchStatus]);
```

* **Execution trace question:** In `TodoDashboard`, the user types "m" in search. List
  renders. Answer: `setQuery('m')` dispatches `queryChanged`; `taskView.query` changes;
  `useSelector(selectTaskQuery)` and `selectVisibleTodos` return new values; `TodoDashboard`
  re-renders; `TodoListPanel` and every `TodoItem` re-render (no `React.memo`).

> **Roman Urdu Tip:** Infinite loop ka shak ho to dekho: kya effect apni hi dependency badal
> raha hai? Agar haan, condition lagao (jaise `fetchStatus === 'idle'`).

### 2.6 `useEffect` execution and cleanup; mount, update, unmount

* **Correct concept:** effects run **after** the browser paints. With `[]` they run once after
  mount; with dependencies they run after any render where a dependency changed; the cleanup
  runs before the next effect run and on unmount. In development, `React.StrictMode` (used in
  `main.jsx`) mounts, unmounts and remounts once to expose missing cleanups.
* **In my project:** `useKeyboardShortcuts.js` adds a `keydown` listener and returns
  `() => window.removeEventListener('keydown', handleKeyDown)`. `GoogleSignInButton.jsx` sets
  `active = false` in cleanup so a late script load does not update an unmounted component.
* **Debugging scenario:** "GitHub login fails with 'code already used' only in development."
  Cause: StrictMode runs the effect twice. My fix in `GitHubCallback.jsx`: `started` ref.
* **Questions:**
  1. **[Basic]** *When does an effect with `[]` run?* Once after the first render (twice in
     StrictMode dev).
  2. **[Medium]** *What if `useKeyboardShortcuts` had no cleanup?* Each remount adds another
     listener, so `/` would run the handler several times.
  3. **[Hard]** *Why does `ConfirmModal`'s effect re-run while open?* `onCancel` is a new
     function each parent render. Fix with `useCallback`.

> **Roman Urdu Tip:** Effect = render ke baad side kaam. Cleanup = jaane se pehle safai.
> Listener lagaya hai to cleanup mein hatana farz hai.

### 2.7 `useMemo`, `useCallback`, `React.memo`, and when memoization is unnecessary

* **Correct concept:** `useMemo(fn, deps)` caches a computed value; `useCallback(fn, deps)`
  caches a function identity; `React.memo(Component)` skips rendering if props are shallowly
  equal. They cost memory and comparisons, so use them only for expensive work or to keep
  props stable for memoized children or effect dependencies.
* **In my project:** none of the three are used (**Not used in this project**). Memoization is
  done with `createSelector` in `todosSelectors.js`. The real place where `useCallback` would
  help is `onCancel` for `ConfirmModal`.
* **When unnecessary:** cheap calculations, small lists, components that rarely render.
* **Question [Hard]:** *If you wrap `TodoItem` in `React.memo`, will it stop re-rendering?*
  Not yet: `TodoListPanel` passes `onDelete={() => onDelete(todo)}`, a new function each
  render, so props are never equal. You must also stabilize that prop.

> **Roman Urdu Tip:** Memo "dawai" hai, "khana" nahi. Jab tak Profiler mein masla na dikhe,
> mat lagao. Interview mein yehi line bolo: "measure first".

### 2.8 `useRef`, `useContext`, `useReducer`

* `useRef`: a box whose `.current` survives renders and does **not** trigger re-render. Used
  for DOM nodes (`buttonRef`, `cancelRef`) and flags (`started` in `GitHubCallback.jsx`) and
  latest callbacks (`onCredentialRef` in `GoogleSignInButton.jsx`).
* `useContext`: reads a Context value. **Not used directly in this project.**
* `useReducer`: local state with a reducer, good for complex form state.
  **Not used in this project.** `AddTodoForm` has 6 `useState` calls; it is a candidate.
* **Question [Medium]:** *Why not `useState` for `started`?* Setting state would re-render and
  would not update synchronously within the same effect run; a ref changes immediately and
  silently.

> **Roman Urdu Tip:** useRef aik dibba hai jis mein value rakho to component dobara nahi chalta. DOM element ya "kya yeh kaam ho chuka" jaisa flag rakhne ke liye best hai.

### 2.9 API calls in React components, and what happens when a request fails

* **My pattern:** components never call Axios directly. They dispatch thunks
  (`TodoDashboard.jsx`), thunks call `todoApi`, `todoApi` calls `apiClient`.
* **Failure path:** Axios rejects; thunk returns `rejectWithValue(message)`; reducer stores
  `fetchError` or resets a loading flag; UI shows an error and a retry button; 401 also
  triggers `expireSession()` through the interceptor.
* **Exercise:** stop the backend, reload, log in again. Expected: "Could not load tasks." with
  "Unable to connect to the server. Is the backend running?" from `fetchTodos`.

> **Roman Urdu Tip:** API fail hone par teen cheezein dekho: error message user ko dikha?
> loading band hua? retry ka rasta hai? Mere project mein teeno hain.

---

## Priority 3: Frontend tools and configuration

### 3.1 npm vs Yarn vs pnpm, `package.json` vs `package-lock.json`

* **Correct concept:** all three install packages from the npm registry. npm comes with Node;
  Yarn and pnpm are alternatives (pnpm saves disk with a shared store and strict
  `node_modules`). My project uses **npm** (both `package-lock.json` files are npm lockfiles).
* `package.json` lists **ranges** (`"axios": "^1.7.0"` means 1.7.0 up to but not 2.0.0).
  `package-lock.json` records the **exact** versions installed, including dependencies of
  dependencies, so every machine and CI gets the same tree. `npm ci` installs exactly from the
  lockfile; `npm install` may update it.
* **Why a lockfile:** without it, two developers could get different minor versions and see
  different bugs ("works on my machine").
* **What breaks if you remove a dependency:** for example removing `axios` from
  `frontend/package.json` and running `npm ci`: `client.js` `import axios from 'axios'` fails,
  Vite shows "Failed to resolve import", the app does not load.
* **Package resolution:** `import axios from 'axios'` is a bare specifier. Node and Vite look
  in `node_modules/axios`, read its `package.json` (`exports` or `main`), and load that file,
  walking up parent folders if needed.

> **Roman Urdu Tip:** `package.json` batata hai "kaunsa version chalega", lockfile batata hai "bilkul kaunsa install hua". CI mein hamesha `npm ci` use karo.

### 3.2 `dependencies` vs `devDependencies` (my real files)

| File | dependencies (needed at runtime) | devDependencies (needed to build, lint) |
|---|---|---|
| `frontend/package.json` | `react`, `react-dom`, `react-redux`, `@reduxjs/toolkit`, `axios`, `lucide-react` | `vite`, `@vitejs/plugin-react`, `eslint`, `@eslint/js`, `eslint-plugin-react-hooks`, `globals`, `tailwindcss`, `postcss`, `autoprefixer`, `@types/react`, `@types/react-dom` |
| `backend/DDD/package.json` | `express`, `cors`, `dotenv`, `zod`, `jsonwebtoken`, `pg`, `mongodb`, `google-auth-library`, `resend` | none |

Why Tailwind is a devDependency: it generates CSS **at build time**; the browser only gets the
final CSS file. For a frontend, everything is bundled anyway, but the split documents intent
and `npm ci --omit=dev` on a server skips build tools. `@types/react` helps editor
autocomplete even without TypeScript.

> **Roman Urdu Tip:** Simple rule: app chalte waqt chahiye to `dependencies`, sirf banate ya check karte waqt chahiye to `devDependencies`. Vite aur ESLint dev hain, React runtime.

### 3.3 `frontend/vite.config.js`, line by line

```js
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  if (!env.VITE_DEV_HOST || !env.VITE_DEV_PORT || !env.VITE_STRICT_PORT) {
    throw new Error('Missing Vite server settings in frontend/.env')
  }
  return {
    plugins: [react()],
    server: {
      host: env.VITE_DEV_HOST,
      port: Number(env.VITE_DEV_PORT),
      strictPort: env.VITE_STRICT_PORT === 'true',
    },
  }
})
```

| Property | What it does | If removed or wrong |
|---|---|---|
| `defineConfig(...)` | Helper that gives editor autocomplete; returns the config unchanged. Accepts a function so the config can depend on `mode` | Works without it, just no hints |
| `({ mode })` | `development` for `vite`, `production` for `vite build` | |
| `loadEnv(mode, process.cwd(), 'VITE_')` | Reads `.env`, `.env.[mode]` files, keeps only `VITE_` keys (config files do not get them automatically) | `env.VITE_DEV_HOST` would be undefined |
| `throw new Error(...)` | Fails fast with a clear message | Note: it also runs for `npm run build`, so CI must set these |
| `plugins: [react()]` | JSX transform with the automatic runtime and **Fast Refresh** (edit a component, keep state) | My components do not `import React`; without the plugin, esbuild's classic JSX would produce `React.createElement` and fail with "React is not defined"; Fast Refresh is lost |
| `server.host` | Address the dev server listens on (`127.0.0.1`) | `0.0.0.0` would expose it on your network |
| `server.port` | `5173` | Must match `GITHUB_REDIRECT_URI` and Google origins |
| `server.strictPort` | `true`: fail if 5173 is busy instead of picking 5174 | A silent port change would break OAuth redirects and CORS |

**Vite's role:** in development it serves source files as native ES modules and transforms
JSX on request (very fast start); in production `vite build` bundles and minifies with Rollup
into `frontend/dist/`.

> **Roman Urdu Tip:** React plugin hata do to JSX `React.createElement` ban jata hai aur mere components mein `React` import nahi, isliye "React is not defined" error aayega.

### 3.4 Proxy vs CORS: how my requests reach the backend

* **My project does not use a Vite proxy.** `client.js` uses the full URL from
  `VITE_API_URL` (`http://127.0.0.1:8001`, the MVC API). The browser page is on port 5173, so
  this is a **cross origin** request, and the backend must allow it: `backend/MVC/server.js`
  uses `cors({ origin: settings.corsOrigins, credentials: true })` with `CORS_ORIGINS` from `.env`.
* **With a proxy** (alternative design):

```js
server: { proxy: { '/api': { target: 'http://127.0.0.1:8001', rewrite: (p) => p.replace(/^\/api/, '') } } }
```

  The browser calls `/api/todos` on 5173 (same origin, no CORS), and the Vite dev server
  forwards it to 8000. Proxy only exists in development; in production you need a reverse
  proxy (Nginx, CloudFront behaviors) or CORS.
* **Interview answer to "Why does a frontend request use `/api` instead of the full URL?"**
  "To keep requests same origin in development through the Vite proxy, avoid CORS, and keep the
  backend URL out of frontend code. My project chose the other option, a full URL plus CORS,
  configured by `VITE_API_URL`."
* **If the backend is down:** Axios rejects with a network error (no `error.response`);
  `getTodoErrorMessage` falls back to "Unable to connect to the server. Is the backend running?"
* **If `VITE_API_URL` is missing:** `client.js` throws `Missing VITE_API_URL in frontend/.env`
  at import time and the page is blank with that error in the console.

> **Roman Urdu Tip:** CORS browser ka rule hai, server ka nahi. Postman mein CORS error kabhi
> nahi aata. Proxy dev server ko "beech ka aadmi" bana deta hai taa-ke browser ko lagay same
> origin hai.

### 3.5 `frontend/eslint.config.js` (flat config)

| Property | Meaning |
|---|---|
| `ignores: ['dist', 'node_modules']` | Do not lint build output or packages |
| `files: ['**/*.{js,jsx}']` | Apply the rules to JS and JSX files |
| `languageOptions.ecmaVersion: 'latest'` | Parse the newest JavaScript syntax |
| `sourceType: 'module'` | Files use `import`/`export` |
| `parserOptions.ecmaFeatures.jsx: true` | Allow JSX syntax |
| `globals: { ...globals.browser, ...globals.node }` | Treat `window`, `document`, `process` as known variables, so `no-undef` does not complain |
| `plugins: { 'react-hooks': reactHooks }` | Adds hook rules |
| `...js.configs.recommended.rules` | Core rules like `no-undef`, `no-unused-vars` |
| `...reactHooks.configs.recommended.rules` | `rules-of-hooks` (hooks only at top level) and `exhaustive-deps` (effect dependencies) |
| `'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }]` | Warn for unused variables, but allow `_` prefixed args like `(_, { rejectWithValue })` in `fetchTodos` |

**Question:** *What does `exhaustive-deps` protect against?* Stale values in effects. It is why
`dispatch` is listed in `[dispatch, fetchStatus]` in `TodoDashboard.jsx`.

> **Roman Urdu Tip:** ESLint code chalane se pehle galtiyan pakarta hai. `exhaustive-deps` rule useEffect ki dependencies yaad dilata hai, jo bohat bugs bachata hai.

### 3.6 Other config files

* `frontend/tailwind.config.js`: `content` globs tell Tailwind which files to scan for class
  names; unused classes are removed from the final CSS. If a path is missing, those classes
  silently disappear.
* `frontend/postcss.config.js`: runs `tailwindcss` (generates CSS) then `autoprefixer` (adds
  vendor prefixes) when Vite processes `index.css`.
* `frontend/index.html`: entry for Vite; `<script type="module" src="/src/main.jsx">` starts
  React; `<div id="root">` is where `createRoot` renders.
* `backend/DDD/package.json`: `"type": "module"` (ES modules), `"engines": { "node": ">=20" }`,
  scripts `start: node server.js` and `dev: node --watch server.js`.
* `.gitignore`: ignores `.env`, `*serviceAccountKey.json`, `node_modules/`, `dist/`, logs,
  `.idea/`. `.vscode` folders were deleted from the repo in commits `d791e86` and `0bd26f4`;
  editor settings are personal and usually not committed.
* `backend/MVC/.env.example`, `backend/DDD/.env.example` and `frontend/.env.example`: templates with placeholder values,
  safe to commit. Real values go in `.env` (ignored).
* Markdown docs: `README.md`, `backend/DDD/ARCHITECTURE.md`, `docs/*.md`; tables and code
  fences render on GitHub.

> **Roman Urdu Tip:** Tailwind ka `content` galat ho to classes chup chaap gayab ho jaati hain. Styling achanak toot jaye to sab se pehle `content` paths check karo.

### 3.7 Debugging with DevTools: "an API request returns HTTP 500"

1. **Network tab:** find the request, check URL, method, request payload, status 500, and the
   response body (`{ "detail": "Internal Server Error" }`).
2. **Backend terminal:** `errorHandler.js` logs `logError('Server', error.stack)` with the
   request label from `logging.js`, like `#012 POST /todos | Server | TypeError: ...`.
3. **Reproduce** with the Postman collection (`postman/ddd-api.postman_collection.json`).
4. **Breakpoint:** run `node --inspect server.js`, open `chrome://inspect`, set a breakpoint in
   `todoController.js` `create`, step into `todoService.create`, read the **call stack** panel.
5. **Frontend breakpoints:** Sources tab, breakpoint inside `createTodo` thunk; Redux DevTools
   shows `todos/createTodo/rejected` with `payload`.
6. **Fix, then add a test** so it does not return.

> **Roman Urdu Tip:** 500 ka matlab: galti server ki hai. Pehle Network tab, phir backend
> terminal ka stack trace, phir breakpoint. Andaazay se code mat badlo, pehle saboot dhoondo.

**Exercise:** start the API with `node --inspect server.js`, attach Chrome DevTools, put a
breakpoint in `TodoService.create`, add a task in the UI, and read the call stack.

---

## Priority 4: Node.js, Express and backend development

The complete backend concept list (concurrency, lifecycle, middleware, errors, auth, tokens,
cookies, validation, REST, status codes, SQL injection, XSS, CSRF, CORS, headers, pagination,
rate limiting, pooling, logging, caching) is in **Section 15**, with the full 10 point
template for each. This part covers the four topics most likely to be misunderstood.

### 4.1 How Node handles concurrent requests

* **Misunderstanding:** "Node creates a thread per request."
* **Correct:** one JS thread; while one request awaits I/O, others run. See Priority 1.4.
* **Analogy:** one chess player playing 20 boards, moving while each opponent thinks.
* **Code:** every repository method in `backend/DDD/src/infrastructure/*` is `async` and awaits
  the driver, so the thread is free during database time.
* **Debugging scenario:** all requests slow during logins: `pbkdf2Sync`.
* **Q [Basic]:** *Is Node good for CPU heavy work?* Not on the main thread; use worker threads
  or another service. **Q [Medium]:** *How many requests can Node handle?* Many concurrent I/O
  bound ones; limited by CPU work per request and database capacity. **Q [Hard]:** *How do you
  use all CPU cores?* Run several processes (cluster mode, PM2, or several containers behind a
  load balancer); my API is stateless enough for this except the scheduler.

> **Roman Urdu Tip:** Node aik shatranj khiladi jaisa hai jo 20 boards par khel raha hai. Jab tak opponent soch raha hai (database), woh doosre board par chal deta hai.

### 4.2 Middleware order and the request lifecycle

* **Misunderstanding:** "Order does not matter."
* **Correct:** Express runs middleware top to bottom until one sends a response.
* **Trace question:** a request `GET /todos` with no token: `cors` adds headers,
  `express.json` skips (no body), `requestLogger` logs `REQUEST`, `/todos` router runs
  `currentUser`, which throws `HttpError(401, 'Not authenticated')`; Express jumps to
  `errorHandler`, which sends 401; `requestLogger`'s `finish` listener logs `RESPONSE 401`.
* **Debugging scenario:** "`req.body` is undefined." Check `express.json()` is before routers
  and the client sent `Content-Type: application/json` (set in `client.js`).

> **Roman Urdu Tip:** `req.body` undefined aaye to do cheezein check karo: `express.json()` routes se pehle hai? aur client ne `Content-Type: application/json` bheja?

### 4.3 Authentication vs authorization

* **Misunderstanding:** "Login means the user can do anything."
* **Correct:** authentication = who you are (`currentUser.js`). Authorization = what you may
  do. My app authorizes by ownership in every query (`owner_uid = $2`). Roles: **Not used in
  this project** (practice task 2).
* **Q [Hard]:** *Where would a missing authorization check be dangerous?* In
  `PostgreSQLTodoRepository.delete()`, without `AND owner_uid = $2` any logged in user could
  delete any todo by id. The old MVC API had exactly that problem until I added `requireAuth`
  and `owner_uid` filters (A10).

> **Roman Urdu Tip:** IDOR attack yaad rakho: URL mein ID badal kar kisi aur ka data. Is se bachne ka tareeqa: har query mein owner check, jaise `owner_uid = $2`.

### 4.4 Cookies vs localStorage vs memory for tokens

| Storage | XSS can read it? | Sent automatically (CSRF risk)? | Survives refresh? |
|---|---|---|---|
| Memory (**my project**, `authSession.js`) | Only while running, not from storage | No | No |
| localStorage | Yes | No | Yes |
| httpOnly cookie | No | Yes (needs `SameSite` or CSRF token) | Yes |

* **Interview answer:** "I keep the access token in memory to reduce XSS exposure, at the cost
  of logging out on refresh. The production fix is a short access token in memory plus a
  refresh token in an `httpOnly`, `Secure`, `SameSite=Strict` cookie."

> **Roman Urdu Tip:** Token kahan rakhna hai, iska "perfect" jawab nahi, sirf trade off hai.
> Interview mein table wali teen cheezein bolo: XSS, CSRF, refresh. Phir apni choice batao.

---

## Priority 5: SQL, PostgreSQL and Sequelize

Sample data for the exercises (shape from `postgresql/schema.js`):

```text
users                                  todos
id  | email          | display_name   id | title        | priority | is_completed | owner_uid
u1  | sara@x.com     | Sara           t1 | Write tests  | HIGH     | false        | u1
u2  | ali@x.com      | Ali            t2 | Read docs    | LOW      | true         | u1
u3  | zain@x.com     | Zain           t3 | Fix bug      | HIGH     | false        | u2
                                       t4 | Old task     | MEDIUM   | false        | u9  (orphan: no FK today)
```

### 5.1 SQL vs NoSQL

* **Correct:** SQL: tables, fixed schema, joins, constraints, ACID transactions. NoSQL
  (MongoDB, Firestore): flexible documents, scale out easily, joins are manual.
* **My project:** the same data in all three. Postgres enforces `UNIQUE(email)`; Mongo needs
  `createIndex({ email: 1 }, { unique: true })` in `MongoAuthRepository.init()`; Firestore
  has no unique constraint, so I used the email hash as the document id.
* **Q [Medium]:** *Why does Firestore need the email hash as the key?* Firestore cannot enforce
  uniqueness on a field; a deterministic document id gives one document per email.

> **Roman Urdu Tip:** SQL mein database rules enforce karta hai (UNIQUE, FK). NoSQL mein aksar yeh kaam tumhare code ko karna parta hai, jaise Firestore mein email hash wala ID.

### 5.2 Keys and constraints

* Primary key: `users.id`, `todos.id`. Unique: `users.email`. Not null: `title`, `priority`.
  **Missing:** foreign key `todos.owner_uid -> users.id` (that is why `t4` can exist), check
  constraints on `priority` and title length.

> **Roman Urdu Tip:** Primary key = row ki pehchaan, foreign key = doosri table se rishta. Mere project mein FK missing hai; yeh baat khud batao aur fix bhi.

### 5.3 Joins: predict the output

**Exercise 1:**

```sql
SELECT u.display_name, t.title
FROM users u INNER JOIN todos t ON t.owner_uid = u.id
ORDER BY t.id;
```

Answer: `Sara | Write tests`, `Sara | Read docs`, `Ali | Fix bug`. Zain has no todos and `t4`
has no user, so neither appears in an INNER JOIN.

**Exercise 2:**

```sql
SELECT u.display_name, COUNT(t.id) AS open_count
FROM users u LEFT JOIN todos t ON t.owner_uid = u.id AND t.is_completed = false
GROUP BY u.display_name ORDER BY u.display_name;
```

Answer: `Ali 1`, `Sara 1`, `Zain 0`. LEFT JOIN keeps every user; the completed filter is in
`ON`, so Zain still appears with 0. If the filter were in `WHERE`, Zain would disappear.

**Exercise 3:**

```sql
SELECT t.title FROM todos t LEFT JOIN users u ON u.id = t.owner_uid WHERE u.id IS NULL;
```

Answer: `Old task`. This query finds orphan rows, and is the cleanup you run before adding the
foreign key.

> **Roman Urdu Tip:** INNER JOIN = dono taraf match zaroori. LEFT JOIN = left wali table ki
> har row aayegi, match na ho to NULL. Filter `ON` mein ya `WHERE` mein, nateeja badal deta hai.

### 5.4 Normalization through BCNF, on my tables

* **1NF:** atomic values, no repeating groups. My tables pass.
* **2NF:** no partial dependency on part of a composite key. Single column keys, so passes.
* **3NF / BCNF:** every non key column depends only on the key. `todos.reminder_email` is a
  copy of the owner's email, so it depends on `owner_uid`, not on `todos.id`. Strictly, that
  is a transitive dependency. I keep it on purpose as a **snapshot** of where the reminder
  goes. In the interview: "I know it is denormalized, and why I accepted it."

> **Roman Urdu Tip:** Normalization ka maqsad: aik cheez aik hi jagah. Agar kahin copy rakhi (jaise `reminder_email`), to wajah batao: snapshot chahiye tha.

### 5.5 ACID, transactions and race conditions

* **ACID:** Atomicity (all or nothing), Consistency (constraints hold), Isolation
  (concurrent transactions do not see half work), Durability (committed data survives).
* **Race in my code:** `TodoService.complete()` reads then saves. Fix with an atomic update:

```sql
UPDATE todos SET is_completed = TRUE, completed_at = now()
WHERE id = $1 AND owner_uid = $2 AND is_completed = FALSE
RETURNING *;
```

  0 rows returned means "not found or already completed".

```js
// Sequelize transaction version
await sequelize.transaction(async (t) => {
  const todo = await Todo.findOne({ where: { id, ownerUid }, lock: t.LOCK.UPDATE, transaction: t });
  if (!todo) throw new TodoNotFoundError();
  if (todo.isCompleted) throw new TaskAlreadyCompletedError();
  await todo.update({ isCompleted: true, completedAt: new Date() }, { transaction: t });
});
```

> **Roman Urdu Tip:** ACID ke chaar lafz aik line mein: sab ya kuch nahi, rules qaim, aik doosre mein dakhal nahi, save hua to pakka. Phir apna race condition example do.

### 5.6 Indexes and query performance

* An index is a sorted structure (B tree) that lets the database find rows without scanning
  the table. Costs: extra storage and slower writes.
* **Exercise:** which index helps `WHERE owner_uid = $1 ORDER BY created_at DESC`? Answer: a
  composite `(owner_uid, created_at DESC)`; column order matters (equality column first).
* Check with `EXPLAIN ANALYZE SELECT ...`; look for `Index Scan` vs `Seq Scan`.

> **Roman Urdu Tip:** Composite index mein column ka order ahem hai: pehle woh jis par `=` lagta hai (`owner_uid`), phir jis se sort hota hai (`created_at`).

### 5.7 Sequelize: models, associations, migrations vs sync, eager vs lazy, N+1

* Models and associations: Section 4d (ii).
* **Migrations vs sync:** Section 4d question 5.
* **Eager loading:** fetch related rows in the same query with `include`.
* **Lazy loading:** fetch later with a getter like `user.getTodos()`.
* **N+1 example and fix:**

```js
// N+1: 1 query for users + 1 query per user
const users = await User.findAll();
for (const u of users) { u.todoList = await u.getTodos(); }

// Fixed: 1 query with a JOIN
const users = await User.findAll({ include: [{ model: Todo, as: 'todos' }] });
```

> **Roman Urdu Tip:** N+1 ko pehchaano: loop ke andar query. Hal: `include` se aik hi query mein JOIN. Yeh sawal Sequelize interview mein zaroor aata hai.

### 5.8 Preventing duplicate records

* Database unique constraint is the real guarantee (code checks alone race, see Section 5
  finding 2). Catch the error (`23505` in `pg`, `SequelizeUniqueConstraintError` in
  Sequelize) and return 400 or 409.
* For Mongo: unique index plus catching error code `11000` (`MongoAuthRepository.signup()`).

**Questions:**
1. **[Basic]** *Primary key vs unique key?* Both unique; a table has one primary key (row
   identity, not null), and can have many unique keys (like `email`).
2. **[Medium]** *What happens in my Postgres signup if two requests use the same email at the
   same time?* Both try `INSERT`; the unique index lets one win; the other gets `23505` and my
   code returns 400. No duplicate is possible.
3. **[Hard]** *Optimistic vs pessimistic locking?* Optimistic: a `version` column, `UPDATE ...
   WHERE version = $v`, retry if 0 rows. Pessimistic: `SELECT ... FOR UPDATE` locks the row.
   Optimistic suits low conflict apps like mine.

> **Roman Urdu Tip:** Duplicate rokne ka asal tala database ka UNIQUE constraint hai. Code ka
> "pehle check karo" wala tareeqa do requests ek sath aayein to fail ho jata hai.

**Exercise:** on a practice database, add `todos_owner_fk`; it will fail because of the orphan
row. Find it with Exercise 3, delete it, then add the constraint.

---

## Priority 6: DSA and problem solving (JavaScript and C++)

Method for every problem: **understand, brute force, optimize, dry run, edge cases, complexity.**

### 6.1 Longest Substring Without Repeating Characters (your C++ problem, now deeper)

* **Pattern:** sliding window + set (or map of last index).
* **Why it works:** the window `[left, right]` always has unique characters; when a repeat
  enters, move `left` past the previous occurrence. Each index enters and leaves once.

```js
function lengthOfLongestSubstring(s) {
  const last = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right += 1) {
    if (last.has(s[right]) && last.get(s[right]) >= left) left = last.get(s[right]) + 1;
    last.set(s[right], right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}
```

```cpp
int lengthOfLongestSubstring(string s) {
    unordered_map<char, int> last;
    int left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); ++right) {
        auto it = last.find(s[right]);
        if (it != last.end() && it->second >= left) left = it->second + 1;
        last[s[right]] = right;
        best = max(best, right - left + 1);
    }
    return best;
}
```

* **Dry run `"abba"`:** r0 a: window "a", best 1. r1 b: "ab", best 2. r2 b: last b at 1 >= 0,
  left = 2, window "b". r3 a: last a at 0 < left 2, so ignore (this is the `>= left` check),
  window "ba", best 2. Answer 2.
* **Edge cases:** empty string (0), all same `"aaaa"` (1), all unique (n), spaces and symbols.
* **Brute force:** check every substring, O(n^3) or O(n^2) with a set. **Optimized:** O(n) time,
  O(k) space (k = distinct characters).

> **Roman Urdu Tip:** `>= left` wali condition sab se ahem hai. Purana duplicate agar window se bahar hai to ignore karo. "abba" ka dry run is liye zaroor karo.

### 6.2 Two Sum (hash map)

```js
function twoSum(nums, target) {
  const seen = new Map();                 // value -> index
  for (let i = 0; i < nums.length; i += 1) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}
```

```cpp
vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < (int)nums.size(); ++i) {
        int need = target - nums[i];
        if (seen.count(need)) return {seen[need], i};
        seen[nums[i]] = i;
    }
    return {};
}
```

O(n) time, O(n) space. Brute force O(n^2). Edge: duplicates like `[3,3]`, target 6: works
because we check before inserting.

> **Roman Urdu Tip:** Har number par socho: "mujhe kitna chahiye?" (target minus number). Woh pehle dekha hua hai to jawab mil gaya. Map mein insert check ke BAAD karo.

### 6.3 Valid Parentheses (stack)

```js
function isValid(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const ch of s) {
    if (ch in pairs) { if (stack.pop() !== pairs[ch]) return false; }
    else stack.push(ch);
  }
  return stack.length === 0;
}
```

```cpp
bool isValid(string s) {
    stack<char> st;
    unordered_map<char, char> pairs = {{')','('}, {']','['}, {'}','{'}};
    for (char c : s) {
        if (pairs.count(c)) { if (st.empty() || st.top() != pairs[c]) return false; st.pop(); }
        else st.push(c);
    }
    return st.empty();
}
```

O(n) time and space. Edge: `"("` (leftover), `")"` (empty stack), `""` (true).

> **Roman Urdu Tip:** Bracket wale har sawal mein stack. Khulne wala bracket push, band hone wala aaye to top match karo. Aakhir mein stack khaali hona chahiye.

### 6.4 Binary Search

```js
function search(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}
```

```cpp
int search(vector<int>& nums, int target) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
    }
    return -1;
}
```

O(log n), O(1). Needs sorted input. `lo + (hi - lo) / 2` avoids integer overflow in C++.

> **Roman Urdu Tip:** Binary search ki shart: array sorted ho. Har qadam par aadha hissa phenk do. `lo <= hi` aur `mid + 1` / `mid - 1` mein galti na karo.

### 6.5 Reverse a Linked List

```js
function reverseList(head) {
  let prev = null, cur = head;
  while (cur) { const next = cur.next; cur.next = prev; prev = cur; cur = next; }
  return prev;
}
```

```cpp
ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr; ListNode* cur = head;
    while (cur) { ListNode* next = cur->next; cur->next = prev; prev = cur; cur = next; }
    return prev;
}
```

O(n), O(1). Dry run `1->2->3`: after step 1 `1->null`, step 2 `2->1`, step 3 `3->2->1`.
Recursive version uses O(n) stack space.

> **Roman Urdu Tip:** Teen pointer yaad rakho: prev, cur, next. Pehle `next` bachao, phir teer ulta karo, phir dono aage barhao. Kaghaz par dabbe aur teer bana kar practice karo.

### 6.6 Maximum sum of a subarray of size k (fixed sliding window)

```js
function maxSumK(nums, k) {
  if (k > nums.length) return null;
  let sum = 0;
  for (let i = 0; i < k; i += 1) sum += nums[i];
  let best = sum;
  for (let i = k; i < nums.length; i += 1) { sum += nums[i] - nums[i - k]; best = Math.max(best, sum); }
  return best;
}
```

```cpp
long long maxSumK(vector<int>& nums, int k) {
    long long sum = 0;
    for (int i = 0; i < k; ++i) sum += nums[i];
    long long best = sum;
    for (int i = k; i < (int)nums.size(); ++i) { sum += nums[i] - nums[i - k]; best = max(best, sum); }
    return best;
}
```

O(n), O(1). Brute force O(n*k).

> **Roman Urdu Tip:** Fixed window mein naya item jodo aur purana nikalo, poora sum dobara mat nikalo. Isi se O(n*k) se O(n) ban jata hai.

### 6.7 Recursion: sum of digits, and a queue example

```js
const sumDigits = (n) => (n < 10 ? n : (n % 10) + sumDigits(Math.floor(n / 10)));
```

```cpp
int sumDigits(int n) { return n < 10 ? n : n % 10 + sumDigits(n / 10); }
```

Base case is required, otherwise stack overflow. O(d) time and stack, d = number of digits.
**Queue in my project:** the reminder scan is a FIFO idea: `getDueReminders()` returns todos
ordered by `reminder_at` and processes them in order.

> **Roman Urdu Tip:** Pattern pehchaano: "longest/shortest substring ya subarray" = sliding
> window; "pair/target" = hash map ya two pointers; "brackets/undo" = stack; "sorted + dhoondo"
> = binary search. Pehle pattern bolo, phir code.

**Exercise:** solve 6.1 to 6.6 in JavaScript from memory in 60 minutes total, then in C++.

---

## Priority 7: OOP, SOLID and system design

### 7.1 Each OOP principle: small example + backend example from my project

**Encapsulation**

```js
class BankAccount { #balance = 0; deposit(x) { if (x <= 0) throw new Error('bad'); this.#balance += x; } get balance() { return this.#balance; } }
```

Backend: `TodoItem.complete()` guards `isCompleted`; `TodoService.#getTodoOrFail()` is private.

**Abstraction**

```js
class Shape { area() { throw new Error('Not implemented'); } }
```

Backend: `EmailSender.send()` in `domain/notification.js`; `ReminderService` does not know Resend exists.

**Inheritance**

```js
class Animal { speak() { return '...'; } } class Dog extends Animal { speak() { return 'Woof'; } }
```

Backend: `class MongoTodoRepository extends TodoRepository`; `class WeakPasswordError extends ValidationException`.

**Polymorphism**

```js
[new Dog(), new Animal()].map((a) => a.speak()); // ['Woof', '...']
```

Backend: `currentUser.js` catches any `ValidationException` subclass (`InvalidEmailError`,
`WeakPasswordError`, ...) with one `instanceof` check. `this.repository.save()` works for all
three databases.

**Interfaces and abstract classes:** JavaScript has neither; I simulate an abstract class with
methods that throw (`TodoRepository`). TypeScript adds `interface` and `abstract class`.

**Composition vs inheritance:** `TodoItem` *has* `ReminderSettings`; `TodoService` *has* a
repository passed in. Prefer composition: easier to swap parts (I swap databases by passing a
different repository, not by subclassing the service).

> **Roman Urdu Tip:** Har pillar ke liye do misaalein: aik chhoti (BankAccount, Animal) aur aik apne project se. Interview mein apne project wali pehle bolo.

### 7.2 SOLID: see Section 4f for the full table with real examples.

### 7.3 System design basics

* **Monolith vs microservices, API gateway, service communication:** Section 4g.
* **Scalability:** vertical (bigger machine) vs horizontal (more machines). My API scales
  horizontally because JWT auth is stateless; only the scheduler needs a single leader.
* **Load balancing:** an ALB or Nginx spreads requests across instances (round robin, least
  connections) and removes unhealthy ones via health checks; my `GET /` is a ready health check.
* **Caching:** browser cache for static files (CloudFront), Redis for hot reads like a user's
  todo list; must invalidate on writes.
* **Database bottlenecks:** missing indexes, no pagination, too many connections (use a pool,
  `pg.Pool`), heavy reads (read replicas).

**Questions:**
1. **[Basic]** *Class vs object?* Class is the blueprint (`TodoItem`), object is one instance
   (`new TodoItem({...})` for "Write tests").
2. **[Medium]** *Where does your project use polymorphism to remove `if` statements?* The
   service never checks which database is active; each repository class implements `save()`.
3. **[Hard]** *Design for 1 million users.* CloudFront + S3 frontend; API containers behind a
   load balancer with autoscaling; RDS with read replicas and connection pooling; Redis cache;
   reminders through a queue and dedicated workers; rate limiting at the gateway; monitoring
   and alerts.

> **Roman Urdu Tip:** System design mein hamesha "bottleneck kahan hai" se shuru karo. Phir
> layer by layer: frontend CDN, backend multiple servers, database index + replicas, cache,
> queue. Diagram bana kar samjhao.

---

## Priority 8: TypeScript, AWS and deployment

**Status:** TypeScript **Not used in this project**. AWS **Not used in this project**. Docker
**Not used in this project**. CI/CD **Not used in this project**. Everything below is
preparation and practice only. **DO NOT CLAIM** hands on experience until you do Section 11.

### 8.1 `type` vs `interface`

* Both describe object shapes. `interface` can be extended and merged (declaration merging),
  good for object contracts like `TodoRepository`. `type` can also express unions and mapped
  types: `type Priority = 'LOW' | 'MEDIUM' | 'HIGH'`. Rule of thumb: interface for objects,
  type for unions and combinations.

> **Roman Urdu Tip:** Object ki shakal = interface. Union ya combination (`'LOW' | 'HIGH'`) = type. Itna yaad ho to 90% sawalon ka jawab aa jata hai.

### 8.2 `any` vs `unknown`

* `any` turns off checking (dangerous). `unknown` means "could be anything, check before use".

```ts
function readDetail(error: unknown): string {
  if (axios.isAxiosError(error)) return error.response?.data?.detail ?? 'Request failed';
  return 'Unexpected error';
}
```

This is a typed version of `getApiErrorMessage` in `frontend/src/api/errors.js`.

> **Roman Urdu Tip:** `any` = "check mat karo" (khatarnak). `unknown` = "pehle check karo phir use karo" (mehfooz). Error handling mein hamesha `unknown`.

### 8.3 Generics

```ts
async function getJson<T>(url: string): Promise<T> {
  const response = await apiClient.get<T>(url);
  return response.data;
}
const todos = await getJson<Todo[]>('/todos'); // todos is Todo[]
```

> **Roman Urdu Tip:** Generic = type ka parameter. `getJson<Todo[]>` kehta hai "is baar jawab Todo ki list hogi". Aik function, bohat types.

### 8.4 TypeScript in React and Express, type safe API responses

```tsx
type TodoItemProps = { todo: Todo; onComplete: (id: string) => void; onDelete: () => void;
  isCompleting: boolean; isDeleting: boolean };
export default function TodoItem(props: TodoItemProps) { /* ... */ }
```

```ts
import type { Request, Response } from 'express';
type AuthedRequest = Request & { user: { uid: string; email: string } };
async function list(req: AuthedRequest, res: Response<Todo[]>) { res.json(await todoService.list(req.user.uid)); }
```

Type safe API responses: share one `Todo` type between backend output (`todoOutput()`) and
frontend (`todoApi.ts`), or generate types from Zod with `z.infer<typeof CreateTodoRequest>`.

> **Roman Urdu Tip:** TypeScript runtime par kuch check nahi karta. Server se aane wala data phir bhi Zod jaise validator se check karo; types sirf compile time ki madad hain.

### 8.5 AWS EC2, S3, RDS, CloudFront, secrets

* **EC2:** virtual server. **S3:** object storage (frontend files). **CloudFront:** CDN with
  HTTPS and caching. **RDS:** managed PostgreSQL (backups, patches, replicas).
* **Secrets:** Secrets Manager or SSM Parameter Store, injected as env vars. Never bake secrets
  into Docker images or frontend builds. Remember: any `VITE_` value is **public** in the
  browser bundle, so only public IDs (like `VITE_GOOGLE_CLIENT_ID`) belong there.

> **Roman Urdu Tip:** `VITE_` se shuru hone wali har value browser mein public hoti hai. Secret key kabhi frontend `.env` mein mat rakho.

### 8.6 Docker fundamentals

* **Image:** packaged app + runtime (built from a Dockerfile). **Container:** a running image.
  **Layers:** each instruction is cached; copy `package*.json` and `npm ci` before copying code
  so dependency installs are cached. Dockerfile for this project: Section 11.4.

> **Roman Urdu Tip:** Image = recipe se bana tiffin, container = khulla hua tiffin jo chal raha hai. `package.json` pehle copy karo taa-ke `npm ci` cache ho jaye.

### 8.7 CI/CD with GitHub Actions

* CI: on every push, install, lint, build, test (workflow in Section 11.4). CD: on merge to
  `main`, build an image, push to ECR, deploy to ECS.

> **Roman Urdu Tip:** CI = har push par check (lint, build, test). CD = pass hone par khud deploy. Pehle CI seekho, CD baad mein.

### 8.8 Deployment troubleshooting

| Symptom | Likely cause in this project |
|---|---|
| API crashes on start: `Missing required setting: X` | Env var not set; `config.js` `required()` |
| Browser: CORS error | `CORS_ORIGINS` does not include the CloudFront URL |
| `ECONNREFUSED` to database | RDS security group does not allow the API |
| Blank frontend, "Missing VITE_API_URL" | Build ran without `VITE_API_URL` |
| Google login fails in production | Production origin not added in Google console |
| Duplicate reminder emails | Two API instances both running the scheduler |

> **Roman Urdu Tip:** Deployment fail ho to pehle logs parho. Mere `config.js` ka "Missing required setting" message aksar seedha masla bata deta hai.

### 8.9 Horizontal vs vertical scaling, microservices deployment

* Vertical: bigger instance, simple, has a ceiling. Horizontal: more instances, needs a
  stateless app and a load balancer.
* Microservices deployment: each service has its own image, pipeline and scaling rules;
  usually ECS or Kubernetes, with service discovery and centralized logs.

**Questions:**
1. **[Basic]** *Why use TypeScript?* Catches type errors at compile time, better autocomplete,
   safer refactors. In my JS project a misspelled `is_complted` would only fail at runtime.
2. **[Medium]** *Where would you start converting your project?* `backend/DDD/src/domain/` (no
   framework code), then `application/`, then presentation; frontend: `api/` then components.
3. **[Hard]** *How would you deploy without downtime?* Two or more tasks behind a load balancer,
   rolling or blue green deployment, health check on `GET /`, database migrations that are
   backward compatible.

> **Roman Urdu Tip:** In topics par sab se important jumla: "Maine is project mein use nahi
> kiya, lekin main yeh jaanta hoon aur aise karunga". Phir aik chhota sa real example do.
> Jhoot pakra jaye to poora interview kharab hota hai.

---

# 14. 20 TRICK QUESTIONS BASED ON MY WEAKNESSES

Cover the answer, choose, then read why the other options are wrong.

**1. [Basic] JavaScript output**

```js
console.log(1); setTimeout(() => console.log(2), 0); Promise.resolve().then(() => console.log(3)); console.log(4);
```

A) 1 2 3 4  B) 1 4 2 3  C) **1 4 3 2**  D) 1 3 4 2

**Answer C.** Sync first (1, 4), then microtask (3), then macrotask (2).
A treats everything as sync. B puts the timer before the Promise (wrong queue order).
D runs the `.then` before the remaining sync line, but microtasks wait for the stack to empty.

**2. [Medium] What does `f()` log?**

```js
async function f() { try { return Promise.reject(new Error('x')); } catch { return 'caught'; } }
f().then(console.log).catch((e) => console.log('outer', e.message));
```

A) caught  B) **outer x**  C) nothing  D) Error thrown synchronously

**Answer B.** `return promise` without `await` hands the rejection to the caller after the
`try` is done. A would need `return await`. C is wrong because the outer `.catch` handles it.
D is wrong: async functions never throw synchronously; they return rejected Promises.

**3. [Medium] `async` return value**

```js
async function g() { return 7; }
const x = g();
console.log(x === 7);
```

A) true  B) **false**  C) TypeError  D) undefined

**Answer B.** `x` is a Promise. A forgets that async wraps values. C and D: nothing throws, the
comparison simply returns false.

**4. [Hard] Without `.unwrap()`**

In `TodoDashboard.handleAdd`, if `.unwrap()` is removed and the server returns 400, what happens?
A) The `catch` in `AddTodoForm` shows the error  B) **"Task added." toast shows and the form clears**
C) The app crashes  D) The request is retried

**Answer B.** `await dispatch(thunk)` always fulfills with an action, so the next line runs. A
needs `.unwrap()` to throw. C: nothing throws. D: no retry logic exists in my thunks.

**5. [Medium] Does `.unwrap()` create a Promise?**

A) Yes, dispatch returns an action and unwrap turns it into a Promise
B) **No, dispatch already returns a Promise; unwrap returns a new Promise of the payload that rejects on failure**
C) Unwrap runs the reducers  D) Unwrap is required for thunks to work

**Answer B.** A is the common misunderstanding: for async thunks, dispatch already returns a
Promise. C: reducers already ran when actions were dispatched. D: my `dispatch(fetchTodos())`
in `useEffect` works without unwrap.

**6. [Medium] Thunk on failure**

In `fetchTodos`, the server is down. Which actions are dispatched?
A) Only `rejected`  B) **`pending`, then `rejected` with `payload` = message**  C) `pending`, then `fulfilled` with `undefined`  D) None

**Answer B.** `pending` always comes first; `rejectWithValue` makes `rejected` carry my message.
A forgets `pending`. C would happen only if the catch returned normally instead of
`rejectWithValue`. D only happens when `condition` returns false.

**7. [Medium] React re-render**

In `TodoDashboard`, `setDeleteTarget(todo)` is called. Which components re-render?
A) Only `ConfirmModal`  B) **`TodoDashboard` and all its children (`AddTodoForm`, `TodoListPanel`, every `TodoItem`, `ConfirmModal`)**
C) Nothing, refs do not re-render  D) Only `TodoItem` for that todo

**Answer B.** State lives in `TodoDashboard`; children re-render by default (no `React.memo`).
A and D assume React re-renders only what changed. C confuses state with refs.

**8. [Hard] Infinite loop**

```js
const [items, setItems] = useState([]);
useEffect(() => { setItems(items.filter(Boolean)); }, [items]);
```

A) Runs once  B) **Infinite loop**  C) Runs twice in StrictMode only  D) Error: hooks order

**Answer B.** `filter` always returns a new array, so `items` changes every time, re-running the
effect. A ignores reference equality. C: StrictMode doubles once, but this never stops. D: the
hook order is fine.

**9. [Medium] Direct mutation**

Outside a reducer, a component does `todos.sort(...)` on `useSelector(selectAllTodos)`. Result?
A) Fine, sort returns a copy  B) **It mutates Redux state in place; may cause wrong UI and an error in development (frozen state)**
C) Immer fixes it automatically  D) Only the local variable changes

**Answer B.** `sort` mutates; RTK freezes state in development, so it can throw. A: `sort` does
not copy (that is why `selectVisibleTodos` uses `[...todos]`). C: Immer only works inside
`createSlice` reducers. D: the variable points to the same array as the store.

**10. [Medium] `useEffect` with `[]`**

When does `useKeyboardShortcuts`'s effect run in development?
A) Before the first render  B) Once  C) **After mount, then cleanup, then again (StrictMode)**  D) On every key press

**Answer C.** StrictMode in `main.jsx` mounts, unmounts and remounts once in dev. A: effects run
after render. B is true in production only. D: the *listener* runs on key press, not the effect.

**11. [Hard] `React.memo` on `TodoItem`**

If you wrap `TodoItem` in `React.memo`, will rows stop re-rendering when the search changes?
A) Yes  B) **No, because `onDelete={() => onDelete(todo)}` is a new function each render**
C) No, memo only works with classes  D) Yes, but only in production

**Answer B.** Shallow prop comparison fails on new function identities. A ignores that prop.
C: memo is for function components. D: production does not change prop identity.

**12. [Medium] API failure**

The backend is stopped. What does `TodoListPanel` show after login and dashboard load?
A) Blank list  B) Endless spinner  C) **"Could not load tasks." plus "Unable to connect to the server. Is the backend running?" and a Try again button**  D) A crash page

**Answer C.** (Login itself needs the backend, so this happens when the backend stops
*after* login.) `fetchTodos.rejected` sets `fetchError`; `renderContent()` checks `error`.
A and B ignore the rejected case. D: errors are caught in the thunk.

**13. [Basic] Middleware order**

If `app.use(errorHandler)` is moved to the top of `app.js`, what happens on a 404 `HttpError`?
A) Same behavior  B) **Express default HTML error page with status from the error or 500; my JSON `{ detail }` is lost**
C) Server will not start  D) The request hangs

**Answer B.** Error middleware only catches errors from middleware registered before it. A is
wrong for that reason. C: it still starts. D: Express's final handler responds.

**14. [Medium] `express.json()` missing**

`POST /auth/login` with a valid JSON body, but `express.json()` was removed. Response?
A) 200  B) 500  C) **422 `email: ...` because `req.body` is undefined and `parseBody` sees `{}`**  D) 400 from the domain

**Answer C.** `parseBody(schema, body ?? {})` fails on the first missing field. A: no body to
validate. B: Zod failure is handled. D: the domain is never reached.

**15. [Medium] 401 vs 404**

User B sends `DELETE /todos/<user A's id>` with B's valid token. Status?
A) 401  B) 403  C) **404**  D) 204

**Answer C.** `TodoService.#getTodoOrFail()` looks up by id and owner, so it is "not found" for
B. A: B is authenticated. B: possible design, but not mine. D: nothing is deleted.

**16. [Medium] SQL result**

```sql
SELECT COUNT(*) FROM users u LEFT JOIN todos t ON t.owner_uid = u.id;
```

With the Priority 5 data (3 users; Sara 2 todos, Ali 1, Zain 0). Result?
A) 3  B) **4**  C) 5  D) 2

**Answer B.** Sara appears twice, Ali once, Zain once with NULLs = 4 rows. A counts users only.
C would include the orphan `t4`, but LEFT JOIN from users does not. D is an INNER JOIN on
distinct users with todos.

**17. [Hard] Unique constraint race**

Two `POST /auth/signup` with the same email hit the PostgreSQL backend at the same moment.
A) Two accounts are created  B) **One succeeds, the other gets 400 "already registered"**
C) Both fail  D) The second overwrites the first

**Answer B.** `users.email UNIQUE` makes the second `INSERT` fail with `23505`, which
`signup()` turns into 400. A is impossible with the constraint. C: one insert wins. D is what
happens in the **Firestore** adapter (Section 5, finding 2), not PostgreSQL.

**18. [Hard] Index choice**

Which index best serves `WHERE owner_uid = $1 ORDER BY created_at DESC`?
A) `(created_at)`  B) **`(owner_uid, created_at DESC)`**  C) `(created_at, owner_uid)`  D) `(title)`

**Answer B.** Equality column first, then the sort column, so the database reads rows already
in order. A and C cannot filter by owner efficiently. D is unrelated.

**19. [Medium] TypeScript: `any` vs `unknown`**

```ts
function f(e: unknown) { return e.message; }
```

A) Compiles  B) **Compile error: `e` is of type unknown**  C) Runtime error only  D) Same as `any`

**Answer B.** `unknown` forces a check (`if (e instanceof Error)`). A and D describe `any`.
C: TypeScript stops it at compile time.

**20. [Medium] TypeScript interface vs runtime**

You declare `interface Todo { title: string }` and the API returns `{ title: 5 }`. What happens?
A) TypeScript throws at runtime  B) **Nothing at runtime; types are erased, so you need runtime validation (like Zod)**
C) Axios converts 5 to "5"  D) Compile error

**Answer B.** Types do not exist at runtime. A: TS never runs. C: Axios does not convert types.
D: the compiler cannot know what the server will send. This is why my backend validates with
Zod in `schemas.js` even though the frontend validates too.

> **Roman Urdu Tip:** Trick question mein jaldi mat karo. Pehle socho: sync hai ya async?
> state badli ya ref? reference naya bana ya wahi? Database constraint hai ya sirf code check?
> Yeh chaar sawal zyada tar tricks khol dete hain.

---

# 15. BACKEND CONCEPTS (WHAT, WHY, WHEN, HOW, WHERE, FAILURE, EXAMPLE, ANSWER, TIP, EXERCISE)

Each concept follows the same 10 points. "Where" always points to real code; "Not used in
this project" marks a gap.

## 15.1 Concurrency and the event loop in Node

1. **What:** Node runs JavaScript on one thread and handles many requests by not waiting on I/O.
2. **Why:** threads per request use lots of memory; most web work is waiting for databases.
3. **When:** I/O heavy APIs (like mine). Not for CPU heavy work on the main thread.
4. **How:** async I/O goes to the OS or libuv thread pool; callbacks return to the event loop;
   microtasks run before the next macrotask.
5. **Where:** every `await this.pool.query(...)` in `postgresql/todoRepository.js`;
   blocking example `pbkdf2Sync` in `security.js`.
6. **If wrong:** a sync CPU task blocks every user; unhandled rejections can crash the process.
7. **Real world:** a chat server keeping 10,000 idle sockets with one process.
8. **Answer:** "Node is single threaded for JavaScript but non blocking for I/O. While one
   request awaits PostgreSQL, others run. CPU heavy work must be async or offloaded; that is
   why I would change `pbkdf2Sync` to async `pbkdf2`."
9. **Roman Urdu Tip:** Aik thread, lekin intezar mein khali nahi baithta. Heavy math us thread
   ko pakar leti hai, isliye usay async ya alag worker mein bhejo.
10. **Exercise:** measure login time with 10 parallel requests (Postman runner) before and
    after switching to async `pbkdf2`. **Expected:** total time drops because hashes run in
    parallel on the thread pool.

## 15.2 Request and response lifecycle

1. **What:** the path a request takes from the socket to the response.
2. **Why:** knowing it lets you place logic correctly and debug.
3. **When:** every request.
4. **How (my app):** TCP connection, Express creates `req`/`res`, middleware chain in
   `app.js`, router, controller, service, repository, database, back up, `res.json()`,
   `finish` event.
5. **Where:** `app.js`, `logging.js` `requestLogger` logs `REQUEST` and on `res.on('finish')`
   logs `RESPONSE` with status and ms.
6. **If wrong:** forgetting to send a response leaves the client hanging until timeout.
7. **Real world:** API gateways add tracing headers at the start of the lifecycle.
8. **Answer:** "A request goes through CORS, JSON parsing, logging, the router, the auth
   middleware, controller, service and repository; any thrown error skips to the error handler.
   My logger records the duration when the response finishes."
9. **Roman Urdu Tip:** Request ko conveyor belt socho: har station (middleware) kuch karta hai
   ya belt rok kar jawab bhej deta hai.
10. **Exercise:** add a `console.log` in `requestLogger`, `currentUser`, `todoController.list`
    and `PostgreSQLTodoRepository.getByOwner`, call `GET /todos`. **Expected:** that exact
    order.

## 15.3 Middleware and its execution order

1. **What:** functions `(req, res, next)` run in registration order.
2. **Why:** reusable cross cutting logic (CORS, parsing, auth, logging).
3. **When:** logic that applies to many routes.
4. **How:** `next()` passes control; `next(err)` or a thrown error jumps to error middleware.
5. **Where:** `app.js` order: `cors`, `express.json`, `requestLogger`, routers, `errorHandler`;
   `routers/todos.js` `router.use(currentUser(authService))`.
6. **If wrong:** `express.json` after routes gives empty bodies; auth after routes leaves them
   unprotected; error handler first catches nothing.
7. **Real world:** `helmet` first, then rate limiter, then body parser, then routes.
8. **Answer:** "Order is execution order. I parse bodies before routes, authenticate at the
   router level for all `/todos` routes, and register the error handler last."
9. **Roman Urdu Tip:** Middleware ki line ulti rakho to security ka darwaza khula reh jata hai.
10. **Exercise:** move `router.use(currentUser(...))` below `router.get('/')` in
    `routers/todos.js` (practice branch). **Expected:** `GET /todos` without token now reaches
    the controller and crashes on `req.user.uid`; move it back.

## 15.4 Error handling middleware

1. **What:** a 4 argument middleware `(error, req, res, next)` that formats errors.
2. **Why:** one consistent error shape, no leaked stack traces.
3. **When:** always, registered last.
4. **How:** controllers throw `HttpError(status, detail)`; Express 5 forwards async errors;
   unknown errors become 500.
5. **Where:** `presentation/middleware/errorHandler.js`, `presentation/httpError.js`,
   translations in `todoController.js` (`TodoNotFoundError` to 404).
6. **If wrong:** clients see HTML errors or stack traces; frontend `getApiErrorMessage` cannot
   read `detail`.
7. **Real world:** error trackers (Sentry) hook into this middleware.
8. **Answer:** "Domain errors are translated to HTTP errors in controllers, and one error
   middleware returns `{ detail }`. Unknown errors log the stack and return a generic 500."
9. **Roman Urdu Tip:** User ko saaf message, developer ko poora stack trace (logs mein).
   Dono ko mix mat karo.
10. **Exercise:** throw `new Error('boom')` in `todoController.list` temporarily. **Expected:**
    client gets 500 `{ detail: 'Internal Server Error' }`, terminal shows the stack.

## 15.5 Authentication vs authorization

1. **What:** authentication proves identity; authorization decides permissions.
2. **Why:** a logged in user must still not access others' data.
3. **When:** authentication on every protected request; authorization on every data access.
4. **How:** JWT verification, then ownership filter or role check.
5. **Where:** `currentUser.js` (authentication); `owner_uid` filters in every todo repository
   (authorization). Roles: **Not used in this project.**
6. **If wrong:** IDOR (insecure direct object reference): changing an id in the URL exposes
   another user's data, like the old MVC API before ownership was added.
7. **Real world:** Google Drive: logged in is not enough; the file must be shared with you.
8. **Answer:** "`currentUser` authenticates the JWT; every query filters by `owner_uid` from
   the token, which is my authorization. I would add roles with a `requireRole` middleware."
9. **Roman Urdu Tip:** Authentication = "tum kaun ho?" Authorization = "tumhe kya karne ki
   ijazat hai?" Pehla login, doosra permission.
10. **Exercise:** remove `AND owner_uid = $2` from `delete()` on a practice branch, test with two
    users. **Expected:** user B can delete A's todo. Restore it.

## 15.6 JWT access and refresh tokens

1. **What:** a signed token `header.payload.signature` carrying claims. Access token = short
   life; refresh token = long life, used only to get a new access token.
2. **Why:** stateless auth that scales; refresh tokens limit damage of a stolen access token.
3. **When:** SPAs and mobile apps calling APIs.
4. **How:** server signs with a secret (HS256) or private key (RS256); verifies signature and
   `exp` on each request.
5. **Where:** `security.js` `createToken()` and `readToken()`; claims `sub`, `email`,
   `database`, `iat`, `exp`. Refresh tokens: **Not used in this project.**
6. **If wrong:** long lived access tokens cannot be revoked; secrets in the payload are
   readable (JWT is signed, not encrypted).
7. **Real world:** 15 minute access token, 7 day rotating refresh token in an httpOnly cookie.
8. **Answer:** "My API issues HS256 access tokens bound to the active database, and also checks
   that the user still exists. I would add rotating refresh tokens stored hashed in the
   database so sessions can be revoked."
9. **Roman Urdu Tip:** JWT ka payload koi bhi parh sakta hai (base64). Signature sirf yeh
   batata hai ke kisi ne badla nahi. Is mein password kabhi mat daalo.
10. **Exercise:** paste a token into jwt.io (use a local test token only). **Expected:** you can
    read `sub`, `email`, `database` without the secret.

## 15.7 Cookies vs localStorage

1. **What:** two places to keep tokens in the browser (plus memory, which my app uses).
2. **Why it matters:** XSS can read localStorage; cookies are sent automatically (CSRF risk).
3. **When:** choose per threat model.
4. **How:** httpOnly cookies cannot be read by JavaScript; `SameSite=Strict/Lax` limits CSRF.
5. **Where:** `frontend/src/features/auth/authSession.js` keeps the token in a module variable.
6. **If wrong:** token in localStorage + one XSS bug = stolen sessions.
7. **Real world:** banks use httpOnly, Secure, SameSite cookies.
8. **Answer:** see Priority 4.4 table: "memory now, httpOnly refresh cookie later".
9. **Roman Urdu Tip:** localStorage aasaan hai lekin XSS ke liye khula. httpOnly cookie
   JavaScript se chhupi hoti hai.
10. **Exercise:** in DevTools Application tab, confirm no token in localStorage or cookies after
    login. **Expected:** nothing stored; refresh logs you out.

## 15.8 Input validation and sanitization

1. **What:** validation rejects bad input; sanitization cleans it (trim, normalize, escape).
2. **Why:** never trust the client; prevents crashes, bad data and injection.
3. **When:** at the API boundary, and business rules in the domain.
4. **How:** Zod schema for shape and types (422), domain value objects for rules (400).
5. **Where:** `presentation/schemas.js` (`CreateTodoRequest`, `SignupRequest`); `TaskTitle`
   trims; `EmailAddress` lowercases; HTML escaping in `reminderService.js` `escapeHtml()` for
   email content.
6. **If wrong:** stored XSS in emails, invalid dates, 500 errors.
7. **Real world:** payment APIs validate every field and reject unknown ones.
8. **Answer:** "Zod validates request shape at the edge and returns 422; domain objects enforce
   rules like title length and reminder timing; user text is HTML escaped before going into
   reminder emails."
9. **Roman Urdu Tip:** Frontend validation user ki suvidha ke liye, backend validation
   security ke liye. Dono chahiye.
10. **Exercise:** send `POST /todos` with `title: 123` in Postman. **Expected:** 422
    `title: Invalid input: expected string, received number` (Zod 4 message).

## 15.9 RESTful API design, HTTP methods and status codes

1. **What:** resources as URLs, actions as methods, results as status codes.
2. **Why:** predictable APIs that clients and tools understand.
3. **When:** most CRUD web APIs.
4. **How:** GET read, POST create, PUT replace, PATCH partial update, DELETE remove;
   2xx success, 4xx client error, 5xx server error.
5. **Where:** Section 4e endpoint table; codes 200, 201, 204, 400, 401, 404, 422, 500.
6. **If wrong:** clients cannot tell success from failure; retries break things.
7. **Real world:** GitHub REST API.
8. **Answer:** "201 for create, 204 for delete, 422 for invalid shape, 400 for business rules,
   401 for auth, 404 for missing or not owned."
9. **Roman Urdu Tip:** 2 = sab theek, 4 = tumhari galti (client), 5 = meri galti (server).
10. **Exercise:** list each DDD endpoint with its success code from memory, then check Section 4e.

## 15.10 SQL injection, XSS and CSRF

1. **What:** SQLi = attacker input changes your SQL. XSS = attacker script runs in a victim's
   browser. CSRF = victim's browser sends an authenticated request the user did not intend.
2. **Why:** top web vulnerabilities.
3. **When:** any app with a database, user content, or cookie auth.
4. **How to prevent:** parameterized queries; escaping output (React escapes by default) and no
   `dangerouslySetInnerHTML`; CSRF tokens or SameSite cookies, or bearer tokens (not sent
   automatically).
5. **Where:** `$1, $2` in all Postgres repositories (SQLi); React JSX rendering `{todo.title}`
   and `escapeHtml()` in `reminderService.js` (XSS); bearer token in memory, so classic CSRF
   does not apply; GitHub OAuth `state` in `githubOAuth.js` (login CSRF).
6. **If wrong:** `"... WHERE email = '" + email + "'"` with `' OR '1'='1` logs in anyone.
7. **Real world:** many data breaches started with SQL injection.
8. **Answer:** "Parameterized queries everywhere, React escaping plus HTML escaping in emails,
   and bearer tokens with an OAuth state value against login CSRF."
9. **Roman Urdu Tip:** SQLi = database ko dhoka. XSS = browser mein ajnabi script. CSRF =
   tumhare naam par jaali request. Teeno ke hal ka aik aik line yaad rakho.
10. **Exercise:** create a todo titled `<img src=x onerror=alert(1)>`. **Expected:** it shows as
    plain text; no alert.

## 15.11 CORS and security headers

1. **What:** CORS tells the browser which other origins may read responses. Security headers
   (`helmet`) tell the browser to enable protections.
2. **Why:** stop random websites from using a logged in user's browser against your API, and
   reduce clickjacking and MIME sniffing.
3. **When:** any browser facing API.
4. **How:** `Access-Control-Allow-Origin` and preflight `OPTIONS`; headers like
   `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`.
5. **Where:** MVC `server.js` `cors({ origin: settings.corsOrigins, credentials: true })`, DDD
   `app.js` the same with `settings.allowedOrigins`; helmet **Not used in this project**.
6. **If wrong:** `*` with credentials is rejected by browsers; missing origin blocks your own
   frontend.
7. **Real world:** production APIs list exact frontend domains.
8. **Answer:** "CORS is enforced by browsers, not servers; I allow only `CORS_ORIGINS`. I would
   add helmet for standard security headers."
9. **Roman Urdu Tip:** CORS server ki hifazat nahi, browser user ki hifazat hai. Curl ya
   Postman par CORS lagta hi nahi.
10. **Exercise:** remove your origin from `CORS_ORIGINS` and reload the app. **Expected:** console
    CORS error, Postman still works.

## 15.12 Pagination and filtering

1. **What:** return data in pages and only matching rows.
2. **Why:** big responses are slow and expensive.
3. **When:** any list that can grow.
4. **How:** `LIMIT/OFFSET` or cursor (`WHERE (created_at, id) < ($cursor) LIMIT n`).
5. **Where:** **Not used in this project**: `GET /todos` returns everything; filtering happens in
   the browser in `selectVisibleTodos`.
6. **If wrong:** a user with 50,000 todos freezes the page and the server.
7. **Real world:** Twitter timelines use cursor pagination.
8. **Answer:** "My API returns all todos and the frontend filters, fine for small data. I would
   add cursor pagination and server side `status` filtering with an `(owner_uid, created_at)`
   index."
9. **Roman Urdu Tip:** Offset aasaan, cursor tez aur stable. Bara data ho to cursor.
10. **Exercise:** Practice task 1 in Section 7.

## 15.13 Rate limiting

1. **What:** limit requests per client per time window.
2. **Why:** stop brute force, abuse and accidental floods.
3. **When:** login, signup, expensive endpoints, public APIs.
4. **How:** count requests per IP or user (memory or Redis), return 429 when exceeded.
5. **Where:** **Not used in this project.**
6. **If wrong:** unlimited password guesses on `/auth/login`.
7. **Real world:** GitHub API rate limits with `X-RateLimit-Remaining` headers.
8. **Answer:** "I would add `express-rate-limit` on `/auth/*`, backed by Redis when running
   several instances so the limit is shared."
9. **Roman Urdu Tip:** Rate limit = "aik minute mein itni dafa se zyada nahi". Login par sab se zaroori.
10. **Exercise:** add `rateLimit({ windowMs: 60_000, limit: 5 })` to `/auth/login`. **Expected:**
    6th request gets 429.

## 15.14 Database connection pooling

1. **What:** a reusable set of open database connections.
2. **Why:** opening a connection per query is slow and can exhaust the database.
3. **When:** every server talking to PostgreSQL.
4. **How:** `pool.query()` borrows a connection and returns it; `pool.connect()` gives a client
   you must `release()`.
5. **Where:** `repositoryFactory.js` `new pg.Pool({ connectionString })` shared by both
   repositories; `#findOrCreateProviderUser()` uses `client.release()` in `finally`.
6. **If wrong:** forgetting `release()` leaks connections until the app hangs.
7. **Real world:** RDS Proxy pools connections for many Lambda functions.
8. **Answer:** "One `pg.Pool` is created at startup and shared. When I need several queries on
   one connection, I `connect()` and always `release()` in `finally`."
9. **Roman Urdu Tip:** Pool = rickshaw stand. Har baar naya rickshaw kharidne ke bajaye stand se
   lo aur wapas chhor do.
10. **Exercise:** comment out `client.release()` on a practice branch and do 11 Google logins
    (pool default max is 10). **Expected:** the 11th hangs.

## 15.15 Logging and backend debugging

1. **What:** recording what the server did, with enough context to debug.
2. **Why:** you cannot attach a debugger in production.
3. **When:** request start and end, important steps, all errors.
4. **How:** structured lines with a request id, level, duration; never log secrets.
5. **Where:** `logging.js` (`logStep`, `logError`, `requestLogger` with `AsyncLocalStorage`
   labels like `#003 POST /todos`); `LOG_LEVEL` from `.env`.
6. **If wrong:** logging passwords or tokens is a security incident; no request id makes
   concurrent logs unreadable.
7. **Real world:** JSON logs shipped to CloudWatch or Datadog, searched by request id.
8. **Answer:** "Each request gets a label stored in `AsyncLocalStorage`, so every step log
   carries it even with concurrent requests. Errors log the stack, never secrets."
9. **Roman Urdu Tip:** Achha log woh hai jo raat 2 baje bina code khole masla bata de.
10. **Exercise:** set `LOG_LEVEL=ERROR` and restart. **Expected:** only errors print.

## 15.16 Caching

1. **What:** keep a copy of data closer or faster to avoid recomputing.
2. **Why:** speed and lower database load.
3. **When:** frequent reads, rare writes.
4. **How:** HTTP cache headers, CDN, in memory, Redis; invalidate on write.
5. **Where:** **Not used in this project** on the server. Frontend memoization with
   `createSelector`. Google script loaded once (`loadGoogleScript()` caches its Promise).
6. **If wrong:** stale data (user completes a todo but sees it open).
7. **Real world:** product pages cached at the CDN.
8. **Answer:** "I would cache each user's todo list in Redis with key `todos:<uid>` and delete
   the key on create, complete or delete."
9. **Roman Urdu Tip:** Cache tez hai lekin purana ho sakta hai. Likhte waqt cache mitana mat bhoolo.
10. **Exercise:** explain how `loadGoogleScript()` in `GoogleSignInButton.jsx` avoids loading the
    script twice. **Expected:** the module level `googleScriptPromise` is reused.

## 15.17 Idempotency and retries

1. **What:** repeating the same request has the same effect as doing it once.
2. **Why:** networks fail; clients and workers retry.
3. **When:** payments, emails, any retried side effect.
4. **How:** idempotent methods (GET, PUT, DELETE) or idempotency keys.
5. **Where:** `ReminderService.buildMessage()` sets
   `idempotencyKey: todo-reminder/<id>/<timestamp>`, passed to Resend in
   `ResendEmailSender.send()`; `markReminderSent()` throws if already sent.
6. **If wrong:** duplicate emails or charges.
7. **Real world:** Stripe `Idempotency-Key` header.
8. **Answer:** "Reminder emails use a stable idempotency key, so if saving `reminder_sent_at`
   fails after sending, the retry does not send a second email."
9. **Roman Urdu Tip:** Idempotent = dobara dabao to bhi aik hi baar kaam ho. Lift ka button
   jaisa.
10. **Exercise:** describe what happens if Resend succeeds but `repository.save(todo)` fails.
    **Expected:** next scan retries; Resend sees the same key and does not send again.

## 15.18 Configuration and secrets

1. **What:** values that change per environment (URLs, keys) kept outside code.
2. **Why:** same code in dev and production; secrets not in Git.
3. **When:** always.
4. **How:** environment variables, `.env` for local, secret managers in cloud, validated at start.
5. **Where:** `config.js` `loadSettings()` with `required()` and `integer()`; `.env.example`
   files; `.gitignore`.
6. **If wrong:** leaked keys, or the app starts with a missing value and fails later.
7. **Real world:** 12 factor apps.
8. **Answer:** "All config comes from env vars, validated at startup so a missing value stops
   the server with a clear message. Secrets stay out of Git."
9. **Roman Urdu Tip:** Code mein secret likha = public secret. Hamesha env var.
10. **Exercise:** remove `AUTH_TOKEN_SECRET` from your environment and start. **Expected:**
    `Missing required setting: AUTH_TOKEN_SECRET`.

> **Roman Urdu Tip:** Backend interview mein har concept ke liye teen cheezein tayyar rakho:
> aik line ki definition, apne project ki file, aur "agar na ho to kya tootega". Yehi
> definition se understanding tak ka safar hai.

