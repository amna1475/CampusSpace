/** @jest-environment node */
import { NextRequest, type NextFetchEvent } from "next/server";
import proxy, { config } from "@/proxy";

const send = (path: string, id?: string) =>
  proxy(
    new NextRequest(`http://localhost:3000${path}`, { headers: id ? { "x-correlation-id": id } : {} }),
    {} as NextFetchEvent,
  );

// How NextResponse.next() tells Next.js to override a request header
const FORWARDED = "x-middleware-request-x-correlation-id";

test("runs for every API route", () => {
  expect(config.matcher).toContain("/api/:path*");
});

test("a caller's correlation ID is forwarded and returned", async () => {
  const res = await send("/api/health", "exam-FA23-BCS-016");

  expect(res?.headers.get("x-correlation-id")).toBe("exam-FA23-BCS-016");
  expect(res?.headers.get(FORWARDED)).toBe("exam-FA23-BCS-016");
});

test.each([undefined, "not valid!", "a".repeat(65)])("%s is replaced by one UUID", async (id) => {
  const res = await send("/api/health", id);

  expect(res?.headers.get("x-correlation-id")).toMatch(/^[0-9a-f-]{36}$/);
  expect(res?.headers.get(FORWARDED)).toBe(res?.headers.get("x-correlation-id"));
});
