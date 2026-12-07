# TodoFlow DDD Structure — Research, Rules, and Implementation Prompt

This document is the evidence-based contract for the backend structure. Code
must not be moved between layers unless the placement rules below support it.

The backend was first written in Python/FastAPI and later moved to
**Node.js + Express** with the same layers, endpoints, and data formats.

## 1. Research evidence

1. [Express: Routing](https://expressjs.com/en/guide/routing.html) documents
   `express.Router` as a modular, mountable route handler. TodoFlow keeps one
   small router per feature (`/auth`, `/todos`) and mounts them in `src/app.js`.
2. [Express: Using middleware](https://expressjs.com/en/guide/using-middleware.html)
   documents router-level middleware. The `currentUser` middleware verifies the
   Bearer token once for every `/todos` route instead of repeating the check.
3. [Express: Error handling](https://expressjs.com/en/guide/error-handling.html)
   explains that Express 5 forwards rejected promises from async handlers to the
   error-handling middleware. Controllers simply `throw new HttpError(...)` and
   one `errorHandler` turns it into `{ "detail": "..." }` JSON.
4. [Microsoft: Designing a DDD-oriented service](https://learn.microsoft.com/dotnet/architecture/microservices/microservice-ddd-cqrs-patterns/ddd-oriented-microservice)
   defines the domain layer as business concepts/rules with no persistence
   details, the application layer as use-case coordination without business
   state, and infrastructure as the implementation of persistence details.
5. [Node.js: ECMAScript modules](https://nodejs.org/api/esm.html) — the project
   uses `"type": "module"` so every file uses standard `import`/`export`.
6. [Node.js: Asynchronous context tracking](https://nodejs.org/api/async_context.html)
   documents `AsyncLocalStorage`, which keeps each request's log label correct
   even when many requests are handled at the same time.
7. [Resend idempotency keys](https://resend.com/changelog/idempotency-keys)
   documents safe duplicate protection for retried email requests. TodoFlow
   uses a stable key made from reminder event, todo ID, and reminder timestamp.

## 2. Placement rules

| Layer/module | What belongs here | What must not be here |
|---|---|---|
| `domain/` | Todo/auth/reminder rules, email/repository ports, value objects and business errors | Express, Zod HTTP schemas, Resend/JWT SDKs, database drivers, environment variables |
| `application/` | Input/output DTOs and auth/todo/reminder use cases | HTTP status codes, database queries, Resend SDK, environment reads |
| `infrastructure/` | Repository adapters, schema/mappers, hashing, Google/GitHub OAuth/JWT, Resend and scheduler adapters | HTTP routes, response shapes, business decisions |
| `presentation/` | Zod schemas, auth middleware, thin routers, controllers and HTTP error mapping | SQL, MongoDB queries, Firestore URLs, hashing, email provider calls |
| `config.js` | Validated environment settings and selected-database normalization | Repository creation, API routes, business rules |
| `logging.js` | Request and bilingual step logging | Domain decisions or persistence logic |
| `src/app.js` | Composition root: create Express, wire repositories/services, middleware, routers, health endpoint | Database CRUD implementation or business rules |
| root `server.js` | Entry point: load settings, listen, start/stop scheduler | Application logic |

## 3. File-size and simplicity rule

The project-specific target is approximately **180 lines or fewer per code
module**. This is not a blind hard limit: a file is split only when it has a
second clear responsibility. Database auth and todo persistence implement two
different repository contracts, so they use separate modules. Tiny one-function
files and a generic `utils.js` are deliberately avoided.

Comments use this aligned meaning:

- **What:** what the class/function does.
- **When:** when the application calls it.
- **How:** the short mechanism or reason needed to understand it.

Comments must explain decisions and boundaries, not repeat obvious JavaScript
syntax. English/Roman Urdu logs remain intact.

## 4. Target structure

```text
backend/DDD/
|-- server.js                     # Entry point
|-- ARCHITECTURE.md               # This evidence and placement contract
|-- package.json
`-- src/
    |-- app.js                    # Express composition root
    |-- config.js                 # Validated .env settings
    |-- logging.js                # Bilingual request logs
    |-- domain/
    |   |-- auth.js               # Auth rules/contracts
    |   |-- reminder.js           # Reminder date rules/value object
    |   |-- notification.js       # Email message + sender port
    |   `-- todo.js               # Todo entity/repository contract
    |-- application/
    |   |-- dto.js                # Use-case boundary data
    |   |-- authService.js        # Signup/password/Google/GitHub/token use cases
    |   |-- todoService.js        # Todo use cases
    |   `-- reminderService.js    # Due email reminder use case
    |-- infrastructure/
    |   |-- security.js           # Password + Google token + app JWT
    |   |-- githubOAuth.js        # GitHub code exchange + verified profile
    |   |-- repositoryFactory.js  # Selected DB adapter wiring
    |   |-- resendEmailSender.js  # EmailSender adapter
    |   |-- reminderScheduler.js  # Interval timer adapter
    |   |-- firestore/
    |   |   |-- restClient.js     # Authorized Firestore REST calls
    |   |   |-- authRepository.js
    |   |   |-- todoRepository.js
    |   |   `-- todoMapper.js
    |   |-- mongodb/
    |   |   |-- authRepository.js
    |   |   `-- todoRepository.js
    |   `-- postgresql/
    |       |-- schema.js         # Safe users/todos table migrations
    |       |-- authRepository.js
    |       `-- todoRepository.js
    `-- presentation/
        |-- schemas.js            # HTTP request/response shapes (Zod)
        |-- httpError.js          # Status code + detail error
        |-- middleware/
        |   |-- currentUser.js    # Bearer token → req.user
        |   `-- errorHandler.js   # Any error → { detail } JSON
        |-- controllers/          # Validation/service calls/error translation
        |   |-- authController.js
        |   `-- todoController.js
        `-- routers/              # URL declarations only
            |-- auth.js
            `-- todos.js
```

## 5. Professional implementation prompt

> Restructure the TodoFlow Express backend into the target tree above. Preserve
> every public endpoint, response shape, business rule, selected-database auth
> behavior, bilingual log, and useful explanation. Keep domain code free of
> frameworks and persistence imports. Keep application services limited to use-
> case coordination. Implement repository contracts only in infrastructure.
> Keep HTTP validation, auth middleware, and error translation only in
> presentation. Validate every `.env` value at startup. Inject services into
> routers from the composition root rather than importing globals. Keep one
> selected database for both users and todos; bind JWT access tokens to that
> database. Split modules only at real responsibility boundaries and keep code
> beginner-readable. Add concise What/When/How comments where a function or
> class crosses a layer boundary. Do not log passwords/tokens or commit
> secrets. After moving code, verify every module loads, run signup, password
> login, Google login, and token-isolation tests for Firestore, MongoDB, and
> PostgreSQL, and run one protected todo API flow.

## 6. Dependency direction

```text
presentation  -> application -> domain
infrastructure ----------------> domain
src/app.js    -> presentation + application + infrastructure
domain        -> Node.js standard library only
```

The API composition root wires the selected repository, application reminder
service, Resend adapter and background scheduler. This keeps a database switch
from changing domain, application, route, or reminder behavior.
