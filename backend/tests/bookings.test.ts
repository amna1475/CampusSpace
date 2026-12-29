import request from "supertest";
import { Booking } from "../src/models/Booking";
import { app, login, useSeededDatabase } from "./helpers";

useSeededDatabase("bookings");

let student: string;
let staff: string;
let roomId: string;
let otherRoomId: string;

beforeAll(async () => {
  [student, staff] = await Promise.all([login("student1"), login("staff1")]);
  const rooms = (await request(app).get("/api/v1/resources?limit=2")).body.data;
  [roomId, otherRoomId] = [rooms[0].id, rooms[1].id];
});
beforeEach(() => Booking.deleteMany({}));

const tomorrow = Date.now() + 24 * 60 * 60 * 1000;
const at = (hours: number) => new Date(tomorrow + hours * 60 * 60 * 1000).toISOString();

const book = (start: number, end: number, resourceId = roomId, auth = student) =>
  request(app)
    .post("/api/v1/bookings")
    .set("Authorization", auth)
    .send({ resourceId, startTime: at(start), endTime: at(end) });

const setStatus = (id: string, status: string, auth = staff) =>
  request(app).patch(`/api/v1/bookings/${id}/status`).set("Authorization", auth).send({ status });

describe("creating bookings", () => {
  test("a student can book a free room", async () => {
    const res = await book(0, 1);

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      status: "pending",
      startTime: at(0),
      endTime: at(1),
      resource: { id: roomId },
    });
  });

  test("staff get 403 and anonymous users get 401", async () => {
    expect((await book(0, 1, roomId, staff)).status).toBe(403);
    expect((await request(app).post("/api/v1/bookings").send({})).status).toBe(401);
  });

  test.each([
    ["missing fields", {}],
    ["end before start", { startTime: at(2), endTime: at(1) }],
    ["zero length", { startTime: at(1), endTime: at(1) }],
    ["past start", { startTime: "2020-01-01T10:00:00Z", endTime: at(1) }],
    ["unparseable date", { startTime: "tomorrow", endTime: at(1) }],
    ["no timezone", { startTime: "2099-01-01T10:00:00", endTime: "2099-01-01T11:00:00" }],
    ["bad room ID", { resourceId: "abc", startTime: at(0), endTime: at(1) }],
  ])("%s returns 422", async (_name, body) => {
    const res = await request(app)
      .post("/api/v1/bookings")
      .set("Authorization", student)
      .send({ ...(Object.keys(body).length ? { resourceId: roomId } : {}), ...body });

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  test("an unknown room returns 404", async () => {
    expect((await book(0, 1, "f".repeat(24))).status).toBe(404);
  });
});

describe("conflicts", () => {
  test.each([
    ["identical", 2, 4],
    ["overlapping the start", 1, 3],
    ["overlapping the end", 3, 5],
    ["inside", 2.5, 3.5],
    ["surrounding", 1, 5],
  ])("%s slot returns a readable 409", async (_name, start, end) => {
    await book(2, 4);
    const res = await book(start, end);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("BOOKING_CONFLICT");
    expect(res.body.error.message).toBe(
      "This room is already booked during the selected time slot. Please choose another time.",
    );
  });

  test("back-to-back slots and other rooms are allowed", async () => {
    await book(2, 4);
    expect((await book(1, 2)).status).toBe(201);
    expect((await book(4, 5)).status).toBe(201);
    expect((await book(2, 4, otherRoomId)).status).toBe(201);
  });

  test("a future booking blocks the slot in every status, even completed", async () => {
    const { id } = (await book(2, 4)).body.data;
    await setStatus(id, "confirmed");
    expect((await book(3, 5)).status).toBe(409);
    expect((await setStatus(id, "completed")).status).toBe(200);
    expect((await book(3, 5)).status).toBe(409);
  });

  test("a booking completed early, after it started, frees the rest of its slot", async () => {
    // at() counts from tomorrow, so -24 is now
    const running = { userId: "a".repeat(24), resourceId: roomId, startTime: at(-25), endTime: at(-22) };
    const { id } = await Booking.create({ ...running, status: "confirmed" });
    expect((await book(-23, -22)).status).toBe(409);
    await setStatus(id, "completed");
    expect((await book(-23, -22)).status).toBe(201);
  });

  test("only one of many simultaneous overlapping requests succeeds", async () => {
    const results = await Promise.all(Array.from({ length: 10 }, (_, i) => book(i * 0.1, 2)));
    const statuses = results.map((res) => res.status).sort();

    expect(statuses).toEqual([201, ...Array(9).fill(409)]);
    expect(await Booking.countDocuments()).toBe(1);
  });
});

describe("listing bookings", () => {
  test("students see their own bookings with room details", async () => {
    await book(0, 1);
    await Booking.create({
      userId: "a".repeat(24),
      resourceId: roomId,
      startTime: at(5),
      endTime: at(6),
    });
    const res = await request(app).get("/api/v1/bookings/mine").set("Authorization", student);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].resource).toMatchObject({ id: roomId, name: expect.any(String) });
  });

  test("staff see all bookings without password data", async () => {
    await book(0, 1);
    const res = await request(app).get("/api/v1/bookings").set("Authorization", staff);

    expect(res.status).toBe(200);
    expect(res.body.data[0].user).toEqual({
      id: expect.any(String),
      username: "student1",
      role: "student",
    });
    expect(res.body.meta.total).toBe(1);
  });

  test("each list is limited to its role", async () => {
    const get = (path: string, auth: string) => request(app).get(path).set("Authorization", auth);
    expect((await get("/api/v1/bookings", student)).status).toBe(403);
    expect((await get("/api/v1/bookings/mine", staff)).status).toBe(403);
  });
});

describe("status updates", () => {
  test("move forward one step at a time", async () => {
    const { id } = (await book(0, 1)).body.data;

    expect((await setStatus(id, "completed")).status).toBe(409);
    expect((await setStatus(id, "confirmed")).body.data.status).toBe("confirmed");
    expect((await setStatus(id, "confirmed")).status).toBe(409);
    expect((await setStatus(id, "pending")).status).toBe(409);
    expect((await setStatus(id, "completed")).body.data.status).toBe("completed");
    expect((await setStatus(id, "confirmed")).status).toBe(409);
  });

  test("students get 403, bad statuses 422, unknown bookings 404", async () => {
    const { id } = (await book(0, 1)).body.data;

    expect((await setStatus(id, "confirmed", student)).status).toBe(403);
    expect((await setStatus(id, "cancelled")).status).toBe(422);
    expect((await setStatus("f".repeat(24), "confirmed")).status).toBe(404);
    expect((await setStatus("not-an-id", "confirmed")).status).toBe(404);
  });
});
