# Cloudpacer Internship: Experience, Learning, and Resume

This README summarizes the practical learning demonstrated by TodoFlow's source
code, project documentation, and Git history. It includes a concise resume
paragraph, a detailed account of the work, and technical skills developed through
the project. Use the official internship title and dates from your internship
records when adding this experience to a resume.

[Project setup](../../README.md) | [Architecture guide](../architecture.md) | [Frontend guide](../../frontend/README.md) | [Backend guide](../../backend/DDD/README.md)

## Resume paragraph

Developed TodoFlow, a full-stack task management application using React, Redux
Toolkit, Tailwind CSS, Python, and FastAPI. Built REST APIs for authentication and
user-specific task management, and implemented interchangeable PostgreSQL,
MongoDB, and Firebase Firestore persistence adapters using Domain-Driven Design
and Onion Architecture. Integrated password authentication, Google sign-in,
GitHub OAuth, JWT sessions, and ownership-based authorization. Implemented
scheduled email reminders with APScheduler and Resend, including persistent
delivery tracking and retry handling. Built responsive interfaces with task
search, filtering, sorting, form validation, and asynchronous state management.
Created Postman API test collections, added request logging, and documented
application setup, architecture, and integration workflows.

## Project experience

During my internship at Cloudpacer, I gained practical experience in full-stack
development by working on TodoFlow, a task management application built with
React, Redux Toolkit, Python, and FastAPI. The application supports user
registration, password login, Google and GitHub sign-in, and personal task
management. Its features include creating, viewing, completing, and deleting
tasks; assigning priorities; searching, filtering, and sorting tasks; tracking
completion statistics; setting due dates; and scheduling email reminders.
Through this project, I learned how user interactions move through frontend
components, application state, API requests, backend business logic, and database
operations.

## Frontend development

I developed skills in JavaScript, JSX, React functional components, props, event
handling, conditional rendering, and controlled forms. I used React hooks such
as `useState`, `useEffect`, and `useRef` to manage component state, side effects,
and interactions with browser elements. I worked with reusable buttons, inputs,
confirmation dialogs, and toast notifications, and used Tailwind CSS to build
responsive layouts. I also implemented form validation, loading indicators,
error messages, keyboard shortcuts, and basic accessibility features such as
descriptive labels, ARIA attributes, and keyboard interactions. Vite, npm,
PostCSS, and ESLint provided experience with frontend development tools,
dependency management, production build configuration, and code quality checks.

## State management and frontend API integration

I learned centralized state management with Redux Toolkit by organizing
authentication, task data, and task display preferences into separate slices. I
used `configureStore`, `createSlice`, `createAsyncThunk`, `useDispatch`, and
`useSelector` to manage application state and asynchronous API operations. I
handled pending, successful, and failed requests, including loading states for
individual task actions. I used memoized selectors to calculate task statistics
and derive filtered and sorted task lists without storing duplicate data. This
work helped me understand the difference between temporary component state and
shared application state. I also integrated Axios through dedicated API modules
and interceptors to attach authorization tokens and clear expired sessions when
the backend returns an unauthorized response.

## Backend development and REST APIs

I gained experience building REST APIs with Python, FastAPI, Uvicorn, and
Pydantic. I implemented endpoints for registration, authentication, task
creation, task retrieval, completion, deletion, and application health checks. I
worked with HTTP methods, status codes, JSON request and response bodies, request
headers, and Bearer authentication. I used Pydantic schemas to validate inputs
and define consistent response structures, and separated HTTP handling from
application workflows. I also learned dependency injection, middleware, CORS
configuration, exception handling, and automatically generated API documentation
through Swagger UI and ReDoc. Python concepts used throughout the project
include classes, abstract base classes, dataclasses, enums, type annotations,
context managers, and custom exceptions.

## Software architecture and design principles

A substantial part of my learning involved comparing Model-View-Controller
(MVC), Domain-Driven Design (DDD), and Onion Architecture. I worked with separate
MVC and DDD implementations of the same task management problem and learned how
their organization affects maintainability and coupling. In the DDD backend, I
separated domain rules, application services, infrastructure adapters, and
presentation code. I used entities and value objects to enforce rules such as
valid task titles, supported priorities, valid reminder times, and preventing
repeated task completion. I also worked with repository interfaces, data
transfer objects, factory-based dependency construction, and a composition root.
This provided practical exposure to separation of concerns, abstraction,
encapsulation, dependency inversion, and other SOLID principles. Comparing the
two implementations helped me understand the trade-offs between a compact MVC
structure and a more layered design with interchangeable dependencies.

## SQL and NoSQL databases

I gained experience with both relational and document databases by implementing
persistence with PostgreSQL, MongoDB, and Firebase Firestore. I learned how to
represent the same application data as SQL rows and NoSQL documents, and how to
convert stored records back into domain objects. With PostgreSQL and Psycopg, I
worked with table creation, parameterized SQL queries, insert-or-update
operations, unique constraints, indexes, and incremental schema changes. With
MongoDB and PyMongo, I worked with collections, document queries, upserts, and
indexes. With Firestore, I worked with authenticated REST requests, user-specific
subcollections, document mapping, and paginated retrieval. Repository adapters
allowed the backend to switch between three database options through
configuration while preserving the application's core workflows. Each selected
database stores its own users and tasks.

## Authentication, authorization, and OAuth

I developed practical authentication and authorization skills by implementing
password-based login, Google Identity Services integration, and GitHub OAuth
login. I worked with salted PBKDF2 password hashing, password verification,
signed JWT access tokens, token expiration, and protected endpoints. Google
login introduced backend ID-token verification, while GitHub login involved
authorization redirects, callback processing, OAuth state validation,
server-side authorization-code exchange, and retrieval of verified account
information. I also learned account-linking rules and the importance of stable
provider identifiers. Authorization restricted task operations to the
authenticated owner, and database-specific token claims prevented a session
issued for one database from being accepted by another. The frontend kept
application access tokens in memory and handled session cleanup on logout or
authentication failure; temporary GitHub OAuth state used session storage.

## Background processing and email reminders

I implemented scheduled email reminders using APScheduler and Resend, gaining
experience with background processing and external service integration. The
reminder workflow supports preset intervals and custom reminder times,
validates that reminders occur before their associated due dates, and normalizes
timestamps to UTC. Reminder schedules and delivery status are persisted in the
selected database so the application can recover pending reminders after
restarting. I worked with periodic database scans, configurable batch sizes,
retrying failed deliveries, and idempotency keys to reduce duplicate email
delivery during retries. I also created HTML emails with plain-text alternatives
and connected scheduler startup and shutdown to FastAPI's application lifecycle.
The documented implementation uses a single application process; coordinating
multiple scheduler processes is a separate production concern.

## API testing, debugging, and code quality

I worked with Postman collections containing reusable requests, response
assertions, and variables for authentication tokens and task identifiers. The
collections cover successful operations and error scenarios such as invalid
input, duplicate accounts, missing authentication, invalid tokens, nonexistent
tasks, and repeated completion. Earlier repository history also contains Python
`unittest` checks for domain validation, password hashing, token modification,
and database isolation, providing evidence of introductory unit-testing work;
those tests were subsequently removed and are not part of the current checkout.
I implemented request logging with request identifiers, response status codes,
execution timing, and layer-specific messages to help trace application behavior.
I also worked with ESLint rules for JavaScript and React hooks and with documented
backend import, dependency, and frontend build checks.

## Development workflow and technical communication

I gained experience using Git and GitHub for version control, incremental
commits, branches, and merges. I worked with Python virtual environments, pip,
npm, dependency manifests, PowerShell commands, and local frontend and backend
servers. I used environment variables and typed configuration to manage API
URLs, database connections, OAuth settings, token configuration, and email
service settings. I learned to separate configuration from application logic
and exclude credentials and generated files from version control. I also wrote
setup instructions, architecture explanations, integration guides, troubleshooting
notes, and technical presentation material, including English and Roman Urdu
explanations. This work strengthened my ability to trace application behavior,
refactor code around clear responsibilities, and explain technical decisions.

## Technical skills for a resume

**Languages and frontend:** Python, JavaScript, SQL, HTML, CSS, JSX, React, React
Hooks, Redux Toolkit, React Redux, Tailwind CSS, Axios, Vite, PostCSS, responsive
interfaces, form validation, asynchronous state management, and basic web
accessibility.

**Backend and databases:** FastAPI, Pydantic, Pydantic Settings, Uvicorn, REST API
development, HTTP, JSON, PostgreSQL, MongoDB, Firebase Firestore, Psycopg, PyMongo,
Firebase Admin SDK, CRUD operations, parameterized SQL, indexing, data mapping,
and schema changes.

**Architecture and security:** MVC, Domain-Driven Design, Onion Architecture,
SOLID principles, object-oriented programming, separation of concerns,
repository pattern, dependency injection, DTOs, JWT authentication, OAuth
integration, Google Identity Services, GitHub OAuth, password hashing,
ownership-based authorization, and session handling.

**Integration and engineering tools:** APScheduler, Resend, background jobs,
transactional email, UTC date handling, Postman, introductory Python unit
testing, Git, GitHub, ESLint, npm, pip, Python virtual environments, environment
variables, PowerShell, debugging, logging, refactoring, and technical
documentation.

## Repository evidence and further reading

| Area | Source |
| --- | --- |
| Frontend structure and state | [Frontend README](../../frontend/README.md) and [Redux Toolkit guide](../../frontend/REDUX_TOOLKIT_GUIDE.md) |
| Backend structure and database selection | [DDD README](../../backend/DDD/README.md) and [repository factory](../../backend/DDD/app/infrastructure/repository_factory.py) |
| Architecture comparison | [DDD and MVC guide](../architecture.md) and [MVC README](../../backend/MVC/README.md) |
| Google and GitHub login | [Google integration](../GOOGLE_LOGIN_INTEGRATION_GUIDE.md) and [GitHub integration](../GITHUB_LOGIN_INTEGRATION_GUIDE.md) |
| Email reminders | [Reminder service guide](../EMAIL_REMINDER_SERVICE_GUIDE.md) |
| API testing | [Postman guide](../api-testing.md) and [Postman collections](../../postman/) |
| Presentation and explanation | [Backend presentation guide](../BACKEND_PRESENTATION_GUIDE.md) |

The descriptions above reflect the project and its development history. They do
not imply measured performance gains, a particular user count, or a production
deployment.
