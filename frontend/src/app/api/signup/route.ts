import { apiFetch, proxy } from "@/lib/api";
import { withRequestLog } from "@/lib/requestLog";

export const POST = withRequestLog(async (request: Request) =>
  proxy(
    apiFetch("/auth/register", {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: await request.text(),
    }),
  ),
);
