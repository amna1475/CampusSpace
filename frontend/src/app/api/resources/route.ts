import type { NextRequest } from "next/server";
import { apiFetch, proxy } from "@/lib/api";
import { withRequestLog } from "@/lib/requestLog";

export const GET = withRequestLog((request: NextRequest) => {
  return proxy(apiFetch(`/resources${request.nextUrl.search}`, { cache: "no-store" }));
});
