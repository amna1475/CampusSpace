import { authedApiFetch, proxy } from "@/lib/api";
import { denyUnlessRole } from "@/lib/auth";
import { withRequestLog } from "@/lib/requestLog";

export const POST = withRequestLog(async (request: Request) => {
  const denied = await denyUnlessRole("student");
  if (denied) return denied;

  return proxy(authedApiFetch("/bookings", { method: "POST", body: await request.text() }));
});
