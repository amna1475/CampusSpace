import { authedApiFetch, proxy } from "@/lib/api";
import { denyUnlessRole } from "@/lib/auth";
import { withRequestLog } from "@/lib/requestLog";

export const PATCH = withRequestLog(async (request: Request, { params }: { params: Promise<{ id: string }> }) => {
  const denied = await denyUnlessRole("staff");
  if (denied) return denied;

  const { id } = await params;
  return proxy(
    authedApiFetch(`/bookings/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: await request.text(),
    }),
  );
});
