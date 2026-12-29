/** @jest-environment node */
import { createServer, type RequestListener, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { GET } from "@/app/api/health/route";

// Real Pino output, collected in memory instead of written to the terminal
const mockLines: string[] = [];
jest.mock("@/lib/logger", () => ({
  logger: jest.requireActual("pino")({}, { write: (line: string) => mockLines.push(line) }),
}));

const ID = "exam-FA23-BCS-016";
let server: Server;

async function startApi(listener: RequestListener) {
  server = createServer(listener);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  process.env.API_BASE_URL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

async function stopApi() {
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
}

const getHealth = () =>
  GET(
    new Request("http://localhost:3000/api/health?token=hidden", {
      headers: { "x-correlation-id": ID, authorization: "Bearer hidden" },
    }),
    undefined,
  );

const logs = () => mockLines.map((line) => JSON.parse(line));

beforeEach(() => {
  mockLines.length = 0;
});

afterEach(async () => {
  if (server.listening) await stopApi();
});

test("returns 200 and forwards the correlation ID when the API is up", async () => {
  const seen: unknown[] = [];
  await startApi((req, res) => {
    seen.push(req.url, req.headers["x-correlation-id"]);
    res.end("{}");
  });

  const res = await getHealth();

  expect(res.status).toBe(200);
  expect(res.headers.get("cache-control")).toBe("no-store");
  const body = await res.json();
  expect(body).toEqual({
    status: "healthy",
    uptime: expect.any(Number),
    timestamp: expect.any(String),
    dependencies: { api: "up" },
  });
  expect(new Date(body.timestamp).toISOString()).toBe(body.timestamp);
  expect(seen).toEqual(["/api/v1/health", ID]);
});

test("returns 503 when the API refuses connections", async () => {
  await startApi((_req, res) => res.end());
  await stopApi();

  const res = await getHealth();

  expect(res.status).toBe(503);
  expect(await res.json()).toMatchObject({ status: "unhealthy", dependencies: { api: "down" } });
});

test("returns 503 when the API answers with an error", async () => {
  await startApi((_req, res) => res.writeHead(502).end());

  expect((await getHealth()).status).toBe(503);
});

test("returns 503 when the API does not answer in time", async () => {
  await startApi(() => {});

  expect((await getHealth()).status).toBe(503);
}, 10_000);

test("logs the request twice with one correlation ID and no secrets", async () => {
  await startApi((_req, res) => res.end("{}"));

  await getHealth();

  expect(logs()).toEqual([
    expect.objectContaining({ msg: "Request received", correlationId: ID, method: "GET", path: "/api/health" }),
    expect.objectContaining({
      msg: "Request completed",
      correlationId: ID,
      statusCode: 200,
      durationMs: expect.any(Number),
    }),
  ]);
  expect(mockLines.join("")).not.toContain("hidden");
});

test("logs why the API is down with the same correlation ID", async () => {
  await startApi((_req, res) => res.writeHead(502).end());

  await getHealth();

  expect(logs()).toHaveLength(3);
  expect(logs().every((line) => line.correlationId === ID)).toBe(true);
  expect(logs()[2]).toMatchObject({ msg: "Request completed", statusCode: 503 });
});
