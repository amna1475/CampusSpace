import os from "node:os";
import mongoose from "mongoose";
import request from "supertest";
import { createApp } from "../src/app";
import { connectDatabase } from "../src/config/database";
import { env } from "../src/config/env";
import { seedDatabase } from "../src/seed/seedDatabase";

export const app = createApp();

export function useSeededDatabase(dbName: string) {
  beforeAll(async () => {
    await connectDatabase(env.MONGODB_URI, {
      dbName,
      // The driver normally loads "os" with a dynamic import(), which Jest does not support.
      runtimeAdapters: { os },
    });
    await seedDatabase();
  });
  afterAll(() => mongoose.disconnect());
}

export async function login(username: string) {
  const res = await request(app).post("/api/v1/auth/login").send({ username, password: "pass1234" });
  return `Bearer ${res.body.accessToken}`;
}
