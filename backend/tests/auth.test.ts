import jwt from "jsonwebtoken";
import request from "supertest";
import { env } from "../src/config/env";
import { User } from "../src/models/User";
import { app, useSeededDatabase } from "./helpers";

useSeededDatabase("auth");

const login = (body: object) => request(app).post("/api/v1/auth/login").send(body);
const mine = (token: string) =>
  request(app).get("/api/v1/bookings/mine").set("Authorization", `Bearer ${token}`);

test.each([
  ["student1", "student"],
  ["staff1", "staff"],
])("%s can log in", async (username, role) => {
  const res = await login({ username, password: "pass1234" });

  expect(res.status).toBe(200);
  expect(res.body).toEqual({
    accessToken: expect.any(String),
    user: { id: expect.any(String), username, role },
  });
});

test("passwords are stored hashed", async () => {
  const user = await User.findOne({ username: "student1" }).select("+passwordHash");
  expect(user?.passwordHash).toMatch(/^\$2[aby]\$10\$/);
});

test("wrong password and unknown user get the same 401", async () => {
  const wrong = await login({ username: "student1", password: "nope" });
  const unknown = await login({ username: "nobody", password: "pass1234" });

  expect([wrong.status, unknown.status]).toEqual([401, 401]);
  expect(wrong.body).toEqual(unknown.body);
});

test("missing or non-string credentials return 422", async () => {
  expect((await login({})).status).toBe(422);
  expect((await login({ username: { $ne: null }, password: "pass1234" })).status).toBe(422);
});

test("expired, forged and unsigned tokens are rejected", async () => {
  const claims = { sub: "a".repeat(24), username: "x", role: "student" };
  const tokens = [
    jwt.sign(claims, env.JWT_SECRET, { expiresIn: -1 }),
    jwt.sign(claims, "some-other-secret"),
    jwt.sign(claims, "", { algorithm: "none" }),
    "garbage",
  ];
  for (const token of tokens) expect((await mine(token)).status).toBe(401);
});
