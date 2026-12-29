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

describe("registration", () => {
  const PASSWORD = "quiet-table-9";
  const register = (body: object) => request(app).post("/api/v1/auth/register").send(body);

  test("a new student can register, log in and see their bookings", async () => {
    const res = await register({ username: "new_student", password: PASSWORD });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      data: { id: expect.any(String), username: "new_student", role: "student" },
    });
    const { body } = await login({ username: "new_student", password: PASSWORD });
    expect((await mine(body.accessToken)).body).toEqual({ data: [] });
    const saved = await User.findOne({ username: "new_student" }).select("+passwordHash");
    expect(saved?.passwordHash).toMatch(/^\$2[aby]\$10\$/);
  });

  test("a requested role is ignored: every new account is a student", async () => {
    const res = await register({ username: "sneaky", password: PASSWORD, role: "staff" });

    expect(res.body.data.role).toBe("student");
    expect((await User.findOne({ username: "sneaky" }))?.role).toBe("student");
  });

  test("registration numbers are saved in capitals and work in any case", async () => {
    const res = await register({ username: " fa23-bcs-101 ", password: PASSWORD });

    expect(res.body.data.username).toBe("FA23-BCS-101");
    expect((await login({ username: "Fa23-Bcs-101", password: PASSWORD })).status).toBe(200);
  });

  test("a taken username returns 409 in any case and keeps the first account", async () => {
    const res = await register({ username: "Student1", password: PASSWORD });

    expect(res.status).toBe(409);
    expect(res.body.error).toEqual({
      code: "USERNAME_TAKEN",
      message: "This username is already taken. Please choose another one.",
    });
    expect((await login({ username: "student1", password: "pass1234" })).status).toBe(200);
  });

  test("only one of several simultaneous registrations succeeds", async () => {
    const results = await Promise.all(
      Array.from({ length: 5 }, () => register({ username: "popular", password: PASSWORD })),
    );
    expect(results.map((res) => res.status).sort()).toEqual([201, 409, 409, 409, 409]);
  });

  test.each([
    ["short username", { username: "ab" }],
    ["long username", { username: "a".repeat(21) }],
    ["spaces in the username", { username: "two words" }],
    ["username object", { username: { $ne: null } }],
    ["short password", { password: "1234567" }],
    ["password over bcrypt's 72 bytes", { password: "é".repeat(37) }],
  ])("%s returns 422", async (_name, change) => {
    const res = await register({ username: "valid_name", password: PASSWORD, ...change });
    expect(res.status).toBe(422);
  });
});
