# TodoFlow

TodoFlow combines a React/Redux frontend with a Node.js + Express backend built
using Domain-Driven Design (DDD). Follow this guide to run the main application on
Windows with PowerShell.

## Internship experience and resume

Read the [Cloudpacer internship learning and resume README](docs/internship/README.md)
for a detailed account of the project work, technical skills, and a concise
paragraph ready to adapt for a resume.

## Project folders

```text
backend/
|-- DDD/        # Main Node.js + Express backend (DDD / Clean Architecture)
`-- MVC/        # Node.js + Express architecture comparison backend (MVC)

frontend/       # Main React + Redux Toolkit frontend
```

## Requirements

Install these before continuing:

- Node.js 20 or newer (the backends use Express 5 and ES modules)
- At least one todo database: Firestore, MongoDB, or PostgreSQL
- A Firebase project and service-account JSON file only when using Firestore
- A Google Cloud Web OAuth client ID to show the optional Google login button

The DDD backend stores both users and todos in the selected database. Firestore,
MongoDB, and PostgreSQL accounts are separate from each other.

## First-time setup

### 1. Prepare your database

For Firestore, download a Firebase service-account JSON file and save it as
`backend/DDD/serviceAccountKey.json`. Firebase Authentication does not need to
be enabled because Firestore itself stores the selected database's accounts.

`serviceAccountKey.json` is excluded by `.gitignore`; never commit it.
For MongoDB or PostgreSQL, use the connection values in `backend/DDD/.env`.

### 2. Configure Google login

Google login uses **Google Identity Services**, not Firebase Authentication.

1. Open [Google Auth Platform](https://console.cloud.google.com/auth/overview)
   and select/create a project.
2. Complete **Branding** with an app name and support email.
3. In **Audience**, choose the audience for the app. During development you can
   keep the app in testing and add your Google account as a test user if needed.
4. Open **Clients**, create an OAuth client, and select **Web application**.
5. Add these **Authorized JavaScript origins**:
   - `http://localhost:5173`
   - `http://127.0.0.1:5173`
6. Copy the generated client ID into both files:

```env
# backend/DDD/.env
GOOGLE_CLIENT_ID=your-id.apps.googleusercontent.com

# frontend/.env
VITE_GOOGLE_CLIENT_ID=your-id.apps.googleusercontent.com
```

Use the exact same client ID in both places and restart both servers. This
popup/callback flow does not need a client secret or authorized redirect URI.

### 3. Install the DDD backend

Open PowerShell in the repository root:

```powershell
cd backend\DDD
npm install
```

### 4. Install the frontend

Open another PowerShell window in the repository root:

```powershell
cd frontend
npm ci
```

## Run the application

Keep two PowerShell terminals open.

### Terminal 1 — DDD backend

From the repository root:

```powershell
cd backend\DDD

# Choose firestore, mongodb, or postgresql.
$env:DATABASE = "firestore"
npm run dev
```

`npm run dev` restarts the server when a file changes; `npm start` runs it once.

To switch databases, stop the backend, change only `DATABASE`, and start it
again. Connection settings can be kept in `backend/DDD/.env`:

```powershell
# MongoDB
$env:DATABASE = "mongodb"
npm run dev

# PostgreSQL
$env:DATABASE = "postgresql"
npm run dev
```

Copy `backend/DDD/.env.example` to `backend/DDD/.env` and add your MongoDB URI
or PostgreSQL URL. The PostgreSQL table and MongoDB collection/index are created
automatically.

Backend URL: <http://127.0.0.1:8000>

The Express backend has no built-in Swagger page; use the
[Postman collections](postman/) to explore the API.

### Terminal 2 — frontend

From the repository root:

```powershell
cd frontend
npm run dev
```

Open <http://localhost:5173> in the browser.

The frontend uses `http://127.0.0.1:8000` by default. If the backend runs on a
different URL, create `frontend/.env`:

```env
VITE_API_URL=http://127.0.0.1:8000
VITE_GOOGLE_CLIENT_ID=your-id.apps.googleusercontent.com
```

Restart `npm run dev` after changing `.env`.

## Verify the projects

Open the backend health check at <http://127.0.0.1:8000> and create a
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

### The frontend cannot connect

Confirm that the backend terminal is running on `http://127.0.0.1:8000` and
that `VITE_API_URL` is correct.

### Signup or login fails

Confirm which `DATABASE` is active. An account created in Firestore must sign up
again in MongoDB or PostgreSQL because each database has separate users.
The same rule applies to Google login: the Google identity is verified once,
but each selected database creates and owns a different local UID/account.

## More documentation

- [Detailed DDD backend guide](backend/DDD/README.md)
- [MVC backend guide](backend/MVC/README.md)
- [Google login integration — complete flow](docs/GOOGLE_LOGIN_INTEGRATION_GUIDE.md)
- [Frontend architecture guide](frontend/README.md)
- [Redux Toolkit guide](frontend/REDUX_TOOLKIT_GUIDE.md)
- [DDD vs MVC comparison](docs/architecture.md)
- [Postman testing guide](docs/api-testing.md)
