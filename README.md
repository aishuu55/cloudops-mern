# CloudOps — Incident workspace

CloudOps is a MERN application for recording and managing service disruptions. Small engineering teams often track incidents in scattered messages or spreadsheets. CloudOps provides a single, searchable incident queue with prioritization, status tracking and activity history.

## Features
- Registration and login with hashed passwords and expiring JWTs.
- Create, view, edit and delete incidents (title, affected service, severity, status and description).
- Search, filter by severity/status and sort by newness or priority.
- Dashboard counts, active severity distribution and resolution rate calculated from actual stored incidents.
- Per-incident activity history for creation and edits.
- Per-account data isolation, server-side input validation and consistent error responses.
- Responsive ivory/lilac interface with an incident detail drawer.

## Stack
React 18, Vite, Node.js 20.19+, Express 4, MongoDB, Mongoose, JSON Web Tokens, bcryptjs, Helmet, CORS, plain CSS, Node.js test runner.

## Architecture
```text
React client (port 5173)
    | JSON REST API + Bearer token
Express application (port 5000)
    | domain validation / auth middleware
Mongoose User and Incident models
    | MongoDB
```

```text
client/src/
  main.jsx       React views and user workflows
  queue.js       Search, sorting and dashboard calculations
  api.js         HTTP JSON request helper
  style.css      Responsive layout and visual system
server/src/
  index.js       Database connection and server startup
  app.js         Routes, authentication and error middleware
  domain.js      Validation and field change logic
  models.js      Mongoose schemas and indexes
server/test/     Automated domain tests
server/scripts/  Live API smoke test
docs/            Verification notes and Code0 activity worksheet
```

Each incident belongs to one user. All reads, updates and deletions are scoped to the authenticated user ID. Changes are stored in an embedded history array. Dashboard analytics are derived from the incident list; they are not mock metrics.

## Setup (Windows / VS Code)

Use Node.js 20.19 or newer (tested on 24.15.0). Open PowerShell in the repository root (the folder containing package.json). For a fresh checkout only, install dependencies and create local configuration. The commands preserve existing environment files.

~~~powershell
npm.cmd ci
if (!(Test-Path client/.env)) { Copy-Item client/.env.example client/.env }
node -e "const f=require('fs');if(!f.existsSync('server/.env'))f.writeFileSync('server/.env',f.readFileSync('server/.env.example','utf8').replace(/JWT_SECRET=.*/, 'JWT_SECRET='+require('crypto').randomBytes(48).toString('hex')),{flag:'wx'})"
~~~

Keep secrets in server/.env only. Vite exposes VITE_ variables to browsers. The default client uses http://localhost:5000/api and the API allows http://localhost:5173.

Run each command in a separate terminal from the repository root. Wait for Local MongoDB ready before starting Express, then wait for the API to listen before opening the client.

~~~powershell
npm.cmd run dev:db
npm.cmd run dev:server
npm.cmd run dev:client
~~~

Open http://localhost:5173 and register. Check http://localhost:5000/api/health for status ok. Stop each foreground process with Ctrl+C. The database launcher downloads a real MongoDB binary on first use (about 882 MB on this Windows machine). It uses WiredTiger storage in %LOCALAPPDATA%/CloudOps/mongo-data and listens on 127.0.0.1:27017 without authentication. Use only for development on a trusted computer. This is not a Windows service.

If MongoDB already runs at mongodb://127.0.0.1:27017/cloudops, skip dev:db. For Atlas, also skip dev:db. Create a cluster, grant a database user read/write access to cloudops, allow your current IP, and copy the Drivers connection string into MONGODB_URI in server/.env. Supply the actual database username and URL-encoded password and put /cloudops before the query string. Restart Express and check health. Atlas was not tested.

## API reference

Base URL: `http://localhost:5000/api`.

| Method | Path | Authentication | Expected success |
|---|---|---|---|
| GET | /health | No | 200 |
| POST | /auth/register | No | 201 |
| POST | /auth/login | No | 200 |
| GET | /incidents | Bearer token | 200 |
| POST | /incidents | Bearer token | 201 |
| GET | /incidents/:id | Bearer token | 200 |
| PUT | /incidents/:id | Bearer token | 200 |
| DELETE | /incidents/:id | Bearer token | 204 |

Register body: `{"name":"Ada","email":"ada@example.com","password":"your-long-password"}`.
Login uses email/password. Send the returned token in the Authorization header as `Bearer <token>`.

Incident input (POST and PUT):
```json
{
  "title": "API latency increasing",
  "service": "Payment gateway",
  "description": "Requests are slower than normal.",
  "severity": "High",
  "status": "Open"
}
```
Invalid fields return 400; invalid/expired tokens return 401; missing or another user's incident returns 404; duplicate email or conflicting update returns 409.

## Test and build
```powershell
npm.cmd audit
npm.cmd test
npm.cmd run build
# With server running against a disposable development database:
npm.cmd run smoke
```
The domain tests cover validation and activity change detection. The smoke script checks registration/login, duplicate emails, authentication, isolation, invalid data, CRUD and history persistence. It deletes its test incident but leaves two disposable accounts. See [verification checklist](docs/TESTING.md) for manual browser checks.

Verified on Windows, 19 December 2026. npm audit reported zero vulnerabilities after upgrading Mongoose to 9.13.6 and the MongoDB driver to 7.9.1. All nine automated tests passed, including queue search, combined filters, sorting, counts and activity ordering. Vite built the production client successfully. All 18 HTTP checks passed against local MongoDB 8.3.16, including a separate read of the updated incident and history. Database restart recovery and a full browser workflow were not tested.

## Screenshots / demonstration

The following previews were captured from the actual React interface, using an intercepted API with synthetic fixtures (not a live MongoDB database):

![Login screen](docs/screenshots/login.png)
![Overview with sample incidents](docs/screenshots/overview-fixture.png)
![Incident details](docs/screenshots/details-fixture.png)

[Mobile preview](docs/screenshots/mobile-fixture.png).

## Code0 development log

**Pending.** No Code0 usage has been recorded. The [Code0 worksheet](docs/CODE0-LOG.md) contains proposed activities for future verification.

## Known limitations

- This is an educational, single-user-per-account incident tracker, not a live cloud monitoring or shared team system.
- Data is user-entered; no service probes, notification delivery, or external integrations.
- The incident list and history are not paginated; suitable for small datasets.
- JWTs are stored in sessionStorage for local development; production should add HTTPS, stronger session management, rate limiting, password recovery, and a security review.
- Deletion permanently removes an incident and its history.
- The frontend and backend run separately in development; production deployment is not configured.
