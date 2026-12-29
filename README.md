# Campus Resource Booking Service

CSC337 Advanced Web Technologies, lab final project

- **Student:** Amna Bibi
- **Registration:** FA23-BCS-016
- **Variant:** 2 (resource: Study Room, conflict rule: overlapping time slots return HTTP 409)

## Structure

```
frontend/   Next.js App Router, TypeScript, Tailwind CSS
backend/    Express, TypeScript, MongoDB (Mongoose)
```

The two apps have separate dependencies and are run and deployed separately.

## Requirements

- Node.js 22 or newer
- A MongoDB Atlas connection string

## Setup

Run from the project root in PowerShell:

```powershell
cd backend
npm install
Copy-Item .env.example .env

cd ../frontend
npm install
Copy-Item .env.example .env.local
```

Fill in `MONGODB_URI` and `JWT_SECRET` in `backend/.env`, and `NEXTAUTH_SECRET` in `frontend/.env.local`. Generate a different value for each secret with:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Never commit `.env` or `.env.local`; both are ignored by git.

Then add the test accounts and study rooms to the database (safe to run again):

```powershell
cd ../backend
npm run seed
```

| Account | Password | Role |
| --- | --- | --- |
| `student1` | `pass1234` | Student |
| `staff1` | `pass1234` | Staff |

## Run

Use two terminals. Start the backend first, also before `npm run build` in `frontend`, so that the ISR page is built with real data.

| Terminal | Command | URL |
| --- | --- | --- |
| 1 | `cd backend; npm run dev` | http://localhost:4000/api/v1/health |
| 2 | `cd frontend; npm run dev` | http://localhost:3000 |

## Health and logs

`GET /api/health` on the frontend returns 200 when the Express API is healthy and 503 when it is not:

```powershell
curl.exe -i -H "x-correlation-id: exam-FA23-BCS-016" http://localhost:3000/api/health
```

Both apps write JSON logs with Pino. The frontend logs `Request received` and `Request completed` for each `/api` request. Both lines, the backend's log line and the response header carry the same correlation ID, which is generated if the request has none. Real output is in [evidence/logs.txt](evidence/logs.txt).

## Checks

| Command | backend | frontend |
| --- | --- | --- |
| `npm run typecheck` | yes | yes |
| `npm test` | yes | yes, runs both kinds below |
| `npm run build` | yes | yes |
| `npm run lint` | | yes |
| `npm run test:unit` (component tests) | | yes |
| `npm run test:e2e` (Playwright) | | yes |

The first backend `npm test` downloads a MongoDB test server (about 900 MB) unless it is already cached in `~/.cache/mongodb-binaries`.

Before the first end-to-end run, install the test browser from `frontend`: `npx playwright install chromium`. To use Microsoft Edge instead, without a download: `$env:PLAYWRIGHT_CHANNEL="msedge"`. End-to-end tests use the real backend with seeded data. They reuse both apps if they are running and start them otherwise. Each run adds two bookings far in the future to that database. [evidence/README.md](evidence/README.md) explains how to capture the results.

## Status

- [x] Phase 1: project setup
- [x] Phase 2: database models, seed data, authentication
- [x] Phase 3: resource and booking API, 409 conflict rule, logging
- [x] Phase 4: frontend pages, NextAuth, optimistic updates, [DECISIONS.md](DECISIONS.md)
- [x] Phase 5: optimistic booking form on the room page and dashboard
- [x] Phase 6: component and end-to-end tests
- [x] Phase 7: health check and structured logging
- [ ] Deployment
