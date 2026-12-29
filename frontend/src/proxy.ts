import { type NextFetchEvent, type NextRequest, NextResponse } from "next/server";
import { type NextRequestWithAuth, withAuth } from "next-auth/middleware";
import { CORRELATION_HEADER, correlationIdFrom } from "@/lib/correlationId";

// Next.js 16 renamed middleware.ts to proxy.ts; it still runs before the page is rendered.
// This is only the first check. The staff page, the Route Handlers and the Express API
// each check the role again.
const protectPages = withAuth(
  function checkRole(request) {
    const role = request.nextauth.token?.user.role;
    if (request.nextUrl.pathname.startsWith("/staff") && role !== "staff") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  },
  {
    // Without a valid session, withAuth redirects to /login?callbackUrl=...
    callbacks: { authorized: ({ token }) => token !== null },
    pages: { signIn: "/login" },
  },
);

/** Gives an API request its correlation ID, for the Route Handler and for the response. */
function correlate(request: NextRequest) {
  const correlationId = correlationIdFrom(request.headers);
  const headers = new Headers(request.headers);
  headers.set(CORRELATION_HEADER, correlationId);

  const response = NextResponse.next({ request: { headers } });
  response.headers.set(CORRELATION_HEADER, correlationId);
  return response;
}

// Logging happens in the Route Handlers (lib/requestLog.ts), so Pino is never imported here.
export default function proxy(request: NextRequest, event: NextFetchEvent) {
  return request.nextUrl.pathname.startsWith("/api/")
    ? correlate(request)
    : protectPages(request as NextRequestWithAuth, event);
}

export const config = { matcher: ["/api/:path*", "/dashboard/:path*", "/staff/:path*"] };
