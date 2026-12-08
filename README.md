# TodoFlow

TodoFlow combines a React/Redux frontend with a **Node.js + Express MVC
backend** that stores users and todos in **PostgreSQL** through the
**Sequelize ORM**. A second backend, built with Domain-Driven Design (DDD), is
kept for architecture comparison. Follow this guide to run the main application
on Windows with PowerShell.

## Internship experience and resume

Read the [Cloudpacer internship learning and resume README](docs/internship/README.md)
for a detailed account of the project work, technical skills, and a concise
paragraph ready to adapt for a resume.

## Project folders

```text
backend/
|-- MVC/        # Main backend: Express MVC + PostgreSQL (Sequelize), port 8001
`-- DDD/        # Comparison backend: Express DDD, PostgreSQL/MongoDB/Firestore, port 8000

frontend/       # React + Redux Toolkit frontend (uses the MVC backend)
```

## Requirements

- Node.js 20 or newer (the backends use Express 5 and ES modules)
- PostgreSQL
- Optional: a Google Cloud Web OAuth client ID (Google login button)
- Optional: a GitHub OAuth App (GitHub login button)
- Optional: a Resend API key (email reminders)

## First-time setup

### 1. Install and configure the MVC backend

```powershell
cd backend\MVC
npm install
Copy-Item .env.example .env
```

Edit `backend/MVC/.env` and set at least:

```env
MVC_DATABASE_URL=postgresql://postgres:your-password@localhost:5432/todoflow_mvc
AUTH_TOKEN_SECRET=a-long-random-secret
```

Create the database and its tables:

```powershell
npm run db:create
npm run db:migrate
```

### 2. Configure Google login (optional)

Google login uses **Google Identity Services**.

1. Open [Google Auth Platform](https://console.cloud.google.com/auth/overview)
   and select/create a project.
2. Complete **Branding** with an app name and support email.
3. In **Audience**, keep the app in testing and add your Google account as a test user if needed.
4. Open **Clients**, create an OAuth client, and select **Web application**.
5. Add these **Authorized JavaScript origins**:
   - `http://localhost:5173`
   - `http://127.0.0.1:5173`
6. Copy the client ID into both files:

```env
# backend/MVC/.env
GOOGLE_CLIENT_ID=your-id.apps.googleusercontent.com

# frontend/.env
VITE_GOOGLE_CLIENT_ID=your-id.apps.googleusercontent.com
```

GitHub login needs `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` and
`GITHUB_REDIRECT_URI` in `backend/MVC/.env`, and the public
`VITE_GITHUB_CLIENT_ID` and `VITE_GITHUB_REDIRECT_URI` in `frontend/.env`.

### 3. Install the frontend

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
```

`frontend/.env` already points to the MVC backend:

```env
VITE_API_URL=http://127.0.0.1:8001
```

## Run the application

Keep two PowerShell terminals open.

### Terminal 1: MVC backend

```powershell
cd backend\MVC
npm run dev
```

API: <http://127.0.0.1:8001>. `npm run dev` restarts on file changes; `npm start`
runs once. Use the [Postman collections](postman/) to explore the API.

### Terminal 2: frontend

```powershell
cd frontend
npm run dev
```

Open <http://127.0.0.1:5173> in the browser.

## Optional: run the DDD backend instead

The DDD backend offers the same API on port 8000 with PostgreSQL, MongoDB or
Firestore. To use it, run it from `backend\DDD` (see its
[README](backend/DDD/README.md)) and set `VITE_API_URL=http://127.0.0.1:8000`
in `frontend/.env`. Accounts are separate in each backend and database.

## Verify the projects

Open the backend health check at <http://127.0.0.1:8001> and create a
production frontend build:

```powershell
cd frontend
npm run build
```

## Common problems

### PowerShell blocks `npm`

If PowerShell refuses to run `npm.ps1`, run this once in the current terminal:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

### The backend does not start

- `Missing required setting: ...`: add it to `backend/MVC/.env`.
- `Table "users" not found`: run `npm run db:migrate` in `backend\MVC`.

### The frontend cannot connect

Confirm the backend terminal shows `Todo MVC API running at http://127.0.0.1:8001`,
that `VITE_API_URL` in `frontend/.env` matches, and restart `npm run dev` after
changing `.env`.

### Signup or login fails after switching backends

The MVC and DDD backends have separate users. An account created in one must
sign up again in the other.

## More documentation

- [MVC backend guide](backend/MVC/README.md)
- [DDD backend guide](backend/DDD/README.md)
- [Google login integration: complete flow](docs/GOOGLE_LOGIN_INTEGRATION_GUIDE.md)
- [Frontend architecture guide](frontend/README.md)
- [Redux Toolkit guide](frontend/REDUX_TOOLKIT_GUIDE.md)
- [DDD vs MVC comparison](docs/architecture.md)
- [Postman testing guide](docs/api-testing.md)
- [Interview study guide](STUDY_README.md)
