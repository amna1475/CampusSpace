# Campus Resource Booking Service

CSC337 Advanced Web Technologies, lab final project

- **Student:** Amna Bibi
- **Registration:** FA23-BCS-016
- **Variant:** 2 (resource: Study Room, conflict rule: overlapping time slots return HTTP 409)

- **Live site:** https://campus-space-seven.vercel.app
- **Live API:** https://campus-space-iuus.onrender.com/api/v1/health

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

New students can create their own account at `/signup`. The suggested username is the registration number, but any free name works. Signup always creates a student; staff accounts only come from the seed.

To use both accounts side by side, log in to the second one in a private (Incognito) window or another browser. Tabs of one browser share the same session cookie, so they are always logged in as the same user.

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

Before the first end-to-end run, install the test browser from `frontend`: `npx playwright install chromium`. To use Microsoft Edge instead, without a download: `$env:PLAYWRIGHT_CHANNEL="msedge"`. End-to-end tests use the real backend with seeded data. They reuse both apps if they are running and start them otherwise. Each run adds three bookings far in the future and one student named `e2e-...` to that database. [evidence/README.md](evidence/README.md) explains how to capture the results.

## Deployment

Deploy the backend first. Both services deploy again when `main` is pushed to GitHub.

**Backend on Render** (Web Service)

| Setting | Value |
| --- | --- |
| Root Directory | `backend` |
| Build Command | `npm install && npm run build` |
| Start Command | `npm start` |
| Health Check Path | `/api/v1/health` |
| Environment | `MONGODB_URI`, `JWT_SECRET` (32 characters or more), `CORS_ORIGIN=https://campus-space-seven.vercel.app` |

`backend/.npmrc` makes npm install TypeScript even though Render sets `NODE_ENV=production`. MongoDB Atlas must allow Render's IP addresses under Network Access. To seed the live database, put its `MONGODB_URI` in `backend/.env` and run `npm run seed` locally.

**Frontend on Vercel** (build settings in `frontend/vercel.json`)

| Setting | Value |
| --- | --- |
| Root Directory | `frontend` |
| Environment | `API_BASE_URL=https://campus-space-iuus.onrender.com`, `NEXTAUTH_URL=https://campus-space-seven.vercel.app`, `NEXTAUTH_SECRET` |

Check the result. The first request may return 503 while a sleeping Render service starts:

```powershell
curl.exe -i -H "x-correlation-id: exam-FA23-BCS-016" https://campus-space-seven.vercel.app/api/health
```

## Final checklist

Checked on 29 December 2026.

**Q1: App Router and rendering**

- [x] Next.js App Router, TypeScript, Tailwind CSS
- [x] Landing, resources, resource detail and dashboard pages
- [x] Shared navbar and footer (`src/app/layout.tsx`)
- [x] Name and registration on every page (`Footer.tsx`)
- [x] SSG `/`, ISR `/resources`, SSR `/resources/[id]` and `/staff`, Client Component `/dashboard`
- [x] Custom 404 (`not-found.tsx`), also for unknown rooms
- [x] Rendering strategy table in [DECISIONS.md](DECISIONS.md)

**Q2: Data and authentication**

- [x] Booking list with TanStack Query (`useMyBookings.ts`)
- [x] Optimistic booking with rollback (`useCreateBooking.ts`)
- [x] The API's exact 409 message is shown for overlapping time slots (`BookingForm.tsx`)
- [x] NextAuth Credentials provider, with the role in the session (`lib/auth.ts`)
- [x] `/dashboard` and `/staff` protected in `src/proxy.ts`, Next.js 16's name for `middleware.ts`
- [x] Extra: student signup at `/signup`, with a 409 for a taken username
- [x] Staff role checked on the server in `/staff` and in the Route Handlers
- [x] Roles checked again by the Express API (`backend/src/middleware/auth.ts`)

**Q3: Testing**

- [x] Jest and React Testing Library component tests (two required, five files present)
- [x] Playwright end-to-end tests (one required, 15 present)
- [x] `npm test` in `frontend` runs both kinds
- [x] Screenshot instructions in [evidence/README.md](evidence/README.md)
- [ ] Retake `evidence/tests.png`: it shows 11 unit tests, from before the health, logging and signup tests were added

**Q4: Monitoring and deployment**

- [x] `/api/health` returns 200, or 503 when the API is down
- [x] Pino JSON logs, two or more per request with the same correlation ID
- [x] Correlation ID set in `src/proxy.ts`, returned in the response header and forwarded to the API
- [x] Real output in [evidence/logs.txt](evidence/logs.txt)
- [x] Frontend live on Vercel, backend live on Render

**Results of the last run**

| Check | Result |
| --- | --- |
| Backend typecheck, build | passed |
| Backend `npm test` | 58 passed |
| Frontend lint, typecheck, build | passed |
| Frontend `npm test` | 26 unit and 15 end-to-end passed |

The end-to-end tests ran against the production build, the real API and a temporary seeded database. On the live site, both logins, the role redirects, the 404 pages and the healthy response were checked. The 503 response was checked locally.
