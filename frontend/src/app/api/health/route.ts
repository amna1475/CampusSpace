import { apiFetch } from "@/lib/api";
import { requestLogger, withRequestLog } from "@/lib/requestLog";

export const runtime = "nodejs"; // for process.uptime()
export const dynamic = "force-dynamic";

const TIMEOUT_MS = 3_000;

async function isApiUp() {
  try {
    const res = await apiFetch("/health", {
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    // A host such as Render answers 502 or 503 itself when the API is down, so any reply is not enough.
    if (!res.ok) requestLogger().warn({ apiStatusCode: res.status }, "API health check failed");
    return res.ok;
  } catch (err) {
    requestLogger().warn({ err }, "API health check failed");
    return false;
  }
}

export const GET = withRequestLog(async () => {
  const up = await isApiUp();
  return Response.json(
    {
      status: up ? "healthy" : "unhealthy",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      dependencies: { api: up ? "up" : "down" },
    },
    { status: up ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
});
