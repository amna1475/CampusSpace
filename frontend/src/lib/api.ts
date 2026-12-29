import "server-only";
import { cookies } from "next/headers";
import { getToken } from "next-auth/jwt";
import { CORRELATION_HEADER } from "./correlationId";
import { currentCorrelationId, requestLogger } from "./requestLog";

/** Calls the Express API from the Next.js server, passing on the correlation ID of the request. */
export function apiFetch(path: string, init?: RequestInit) {
  const baseUrl = process.env.API_BASE_URL;
  if (!baseUrl) throw new Error("API_BASE_URL is not set");

  const headers = new Headers(init?.headers);
  const correlationId = currentCorrelationId();
  if (correlationId) headers.set(CORRELATION_HEADER, correlationId);

  return fetch(`${baseUrl.replace(/\/$/, "")}/api/v1${path}`, {
    // Long enough for a sleeping free-tier backend to wake up
    signal: AbortSignal.timeout(50_000),
    ...init,
    headers,
  });
}

/** Same as apiFetch, but sends the logged-in user's access token and is never cached. */
export async function authedApiFetch(path: string, init?: RequestInit) {
  const cookieStore = await cookies();
  const token = await getToken({
    req: {
      cookies: Object.fromEntries(cookieStore.getAll().map(({ name, value }) => [name, value])),
      headers: {},
    } as Parameters<typeof getToken>[0]["req"],
  });

  return apiFetch(path, {
    ...init,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token.accessToken}` }),
    },
  });
}

/** Passes an API response through to the browser, for use in Route Handlers. */
export async function proxy(call: Promise<Response>) {
  try {
    const res = await call;
    const headers = new Headers({ "Content-Type": "application/json" });
    const correlationId = res.headers.get("x-correlation-id");
    if (correlationId) headers.set("x-correlation-id", correlationId);
    return new Response(await res.text(), { status: res.status, headers });
  } catch (error) {
    requestLogger().error({ err: error }, "API request failed");
    return Response.json(
      { error: { code: "API_UNAVAILABLE", message: "The booking service is unavailable. Please try again." } },
      { status: 502 },
    );
  }
}
