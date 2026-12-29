# Rendering decisions

| Page | Strategy | Reason |
| --- | --- | --- |
| `/` | SSG (`dynamic = "force-static"`) | The content is the same for everyone and only changes with a deployment, so it is built once and served as static HTML. Featured rooms are loaded in the browser, which keeps the page static and never shows outdated room links. |
| `/resources` | ISR (`revalidate = 60`), with a Client Component for search and pagination | The catalogue is public and changes rarely. Visitors get static HTML at once, and it is regenerated at most once a minute. Searches and other pages are fetched in the browser. |
| `/resources/[id]` | SSR (`dynamic = "force-dynamic"`, `cache: "no-store"`) | The page depends on the visitor's session (booking form, login link or staff message) and must show current room details. An unknown ID calls `notFound()`. |
| `/dashboard` | Client Component with TanStack Query | Bookings are private and change often. `proxy.ts` sends logged-out visitors to `/login`. A static shell loads instantly, then the browser fetches, caches and refreshes the list. |
| `/staff` | SSR Server Component (`dynamic = "force-dynamic"`) | `proxy.ts` and then the page itself check the role on the server before any booking is fetched, so other users never receive the data. The table is a Client Component, for search, filters and status buttons. |
| `/login`, `/signup` | Static pages with a Client Component form | The pages are the same for everyone. The forms need browser state for input, errors and the redirect. |
| 404 (`not-found.tsx`) | Static Server Component | It needs no data. It also renders when `/resources/[id]` calls `notFound()`. |

## Supporting decisions

- **Navbar reads the session in the browser.** Reading it in the shared layout on the server would make every page dynamic and remove SSG and ISR.
- **Roles are checked in four places.** `proxy.ts` (Next.js 16's name for `middleware.ts`) redirects visitors away from `/dashboard` and `/staff` early. The staff page, the Route Handlers and the Express API then each check again, because middleware alone can be misconfigured or bypassed.
- **The API token never reaches browser JavaScript.** NextAuth keeps it in an encrypted, httpOnly cookie. Client Components call Route Handlers under `/api`, which add the token and forward the request to `API_BASE_URL`.
- **Optimistic booking with rollback.** `useCreateBooking` snapshots the cached bookings, inserts a temporary one straight away, restores the snapshot if the API returns an error such as 409, and otherwise swaps in the server's booking. The form is on the room page (for that room) and on the dashboard (with a choice of room). Both share one query key, so both lists update together.
- **Staff status updates** use `useMutation`, then `router.refresh()`, because the staff list is rendered on the server.
- **`/resources/[id]` has no `loading.tsx`.** A loading boundary starts the response with status 200 before `notFound()` runs, so unknown rooms would not return a real 404.
- **If the API is down during a build,** `/resources` is built without data and the browser loads the catalogue. After the build, a failed refresh keeps the last good page.
- **Room photos are illustrative.** The API has no photo field, so `roomPhotos.ts` matches rooms to stock photos stored in the project (credits in `src/assets/photos/CREDITS.md`). Fonts are stored in the project too.
- **A conflict means the same room at an overlapping time (409).** Back-to-back slots and other rooms are allowed. A future booking holds its slot in every status, even if staff mark it completed early. Once it has started, completing it frees the rest of the slot.
- **Signup only creates students.** The API sets the role itself and drops any role in the request, so nobody can sign up as staff. A unique index rejects a taken username with 409, also when two requests arrive together. Registration numbers are stored in capitals and other names in lowercase, so login works in any case. There is no email check or password reset.
- **Availability is calculated, not stored.** The API marks a room as in use while a pending or confirmed booking covers the current time. `/resources` can show it up to a minute late because of ISR; the browser refreshes data older than that, and the room page is always current.
- **Correlation IDs start in `proxy.ts`, logging happens in the Route Handlers.** `proxy.ts` only sets the ID, because it cannot see the final status. `withRequestLog` wraps each handler, logs its status and duration, and `apiFetch` forwards the ID to Express. Logs hold the path only, never headers, bodies or query strings.
- **`/api/health` needs a successful reply from the API within 3 seconds.** A hosting platform can answer 502 or 503 on behalf of a stopped API, so an error reply counts as down. So does an API that has lost its database.
- **Design tokens** for colour, type, spacing, borders and shadows are defined once in `globals.css`.
- **Booking times are campus time (Pakistan, UTC+5)** when entered and displayed, and are stored in UTC.
