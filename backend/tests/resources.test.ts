import request from "supertest";
import { Booking } from "../src/models/Booking";
import { app, useSeededDatabase } from "./helpers";

useSeededDatabase("resources");

const list = (query: string) => request(app).get(`/api/v1/resources${query}`);

test("lists rooms with pagination metadata", async () => {
  const first = await list("?page=1&limit=5");
  const last = await list("?page=3&limit=5");

  expect(first.status).toBe(200);
  expect(first.body.data).toHaveLength(5);
  expect(first.body.meta).toEqual({ page: 1, limit: 5, total: 14, totalPages: 3 });
  expect(last.body.data).toHaveLength(4);
  expect(Object.keys(first.body.data[0]).sort()).toEqual(
    ["amenities", "available", "capacity", "description", "id", "location", "name"],
  );
});

test("blank query parameters use the defaults", async () => {
  const res = await list("?page=&limit=&q=");
  expect(res.body.meta).toEqual({ page: 1, limit: 10, total: 14, totalPages: 2 });
});

test("search ignores case and treats special characters literally", async () => {
  expect((await list("?q=SILENT%20pod")).body.meta.total).toBe(2);
  expect((await list("?q=.*")).body.meta.total).toBe(0);
  expect((await list("?q=(")).status).toBe(200);
});

test.each(["?page=0", "?page=abc", "?limit=51", "?q=a&q=b"])("%s returns 422", async (query) => {
  expect((await list(query)).status).toBe(422);
});

test("returns one room, and 404 for unknown or malformed IDs", async () => {
  const room = (await list("?limit=1")).body.data[0];

  const found = await list(`/${room.id}`);
  expect(found.status).toBe(200);
  expect(found.body.data).toEqual(room);
  expect((await list(`/${"f".repeat(24)}`)).status).toBe(404);
  expect((await list("/not-an-id")).status).toBe(404);
});

test.each([
  ["pending, in progress", "pending", -1, 1, false],
  ["confirmed, in progress", "confirmed", -1, 1, false],
  ["completed early", "completed", -1, 1, true],
  ["already over", "confirmed", -2, -1, true],
  ["still to come", "confirmed", 1, 2, true],
] as const)("availability with a booking that is %s", async (_name, status, start, end, available) => {
  const [room, other] = (await list("?limit=2")).body.data;
  const at = (hours: number) => new Date(Date.now() + hours * 60 * 60 * 1000);
  await Booking.create({
    userId: "f".repeat(24),
    resourceId: room.id,
    status,
    startTime: at(start),
    endTime: at(end),
  });

  const rooms = (await list("?limit=2")).body.data;
  const detail = (await list(`/${room.id}`)).body.data;
  await Booking.deleteMany({});

  expect(rooms[0]).toEqual({ ...room, available });
  expect(rooms[1]).toEqual({ ...other, available: true });
  expect(detail.available).toBe(available);
});
