import mongoose from "mongoose";
import request from "supertest";
import { app, useSeededDatabase } from "./helpers";

useSeededDatabase("app");

test("CORS allows only the configured origin", async () => {
  const from = (origin: string) => request(app).get("/api/v1/resources").set("Origin", origin);

  const allowed = await from("http://localhost:3000");
  expect(allowed.headers["access-control-allow-origin"]).toBe("http://localhost:3000");
  const denied = await from("https://evil.example");
  expect(denied.headers["access-control-allow-origin"]).toBeUndefined();
});

test("malformed JSON returns 400 and unknown routes return 404", async () => {
  const bad = await request(app)
    .post("/api/v1/auth/login")
    .set("Content-Type", "application/json")
    .send("{oops");
  expect(bad.status).toBe(400);
  expect((await request(app).get("/api/v1/nothing")).status).toBe(404);
});

test("correlation IDs are reused when valid and generated otherwise", async () => {
  const send = (id: string) => request(app).get("/api/v1/resources").set("X-Correlation-Id", id);

  expect((await send("abc-123")).headers["x-correlation-id"]).toBe("abc-123");
  expect((await send("not valid!")).headers["x-correlation-id"]).toMatch(/^[0-9a-f-]{36}$/);
});

test("health reports the database state", async () => {
  const up = await request(app).get("/api/v1/health");
  expect(up.status).toBe(200);
  expect(up.body).toEqual({ status: "ok", database: "connected" });

  await mongoose.disconnect();
  const down = await request(app).get("/api/v1/health");
  expect(down.status).toBe(503);
  expect(down.body).toEqual({ status: "unavailable", database: "disconnected" });
});
