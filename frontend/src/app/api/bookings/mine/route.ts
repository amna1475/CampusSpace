import { authedApiFetch, proxy } from "@/lib/api";
import { denyUnlessRole } from "@/lib/auth";
import { withRequestLog } from "@/lib/requestLog";

export const GET = withRequestLog(async () => {
  return (await denyUnlessRole("student")) ?? proxy(authedApiFetch("/bookings/mine"));
});
