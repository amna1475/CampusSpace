import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { webcrypto } from "node:crypto";
import { BookingForm } from "@/components/BookingForm";
import { StudentDashboard } from "@/components/StudentDashboard";
import { MY_BOOKINGS_KEY } from "@/lib/useMyBookings";
import type { Booking } from "@/types/api";

jest.mock("next-auth/react", () => ({
  useSession: () => ({
    status: "authenticated",
    data: { user: { id: "1", username: "student1", role: "student" } },
  }),
}));

// jsdom does not provide crypto.randomUUID
Object.defineProperty(globalThis, "crypto", { value: webcrypto });

const resource = {
  id: "room-1",
  name: "Library Study Room A",
  description: "Quiet room",
  location: "Central Library",
  capacity: 4,
  amenities: ["Wi-Fi"],
};
const existing: Booking = {
  id: "existing",
  resource,
  status: "confirmed",
  startTime: "2099-01-04T05:00:00.000Z",
  endTime: "2099-01-04T06:00:00.000Z",
};
const CONFLICT =
  "This room is already booked during the selected time slot. Please choose another time.";

const reply = (status: number, body: unknown) => ({
  ok: status < 400,
  status,
  json: async () => body,
});

let saved: Booking[];
let respond: (value: unknown) => void;
let fetchMock: jest.Mock;
let queryClient: QueryClient;

beforeEach(() => {
  saved = [existing];
  const post = new Promise((resolve) => (respond = resolve));
  fetchMock = jest.fn((url: string, init?: RequestInit) => {
    if (init?.method === "POST") return post;
    return Promise.resolve(reply(200, { data: url.startsWith("/api/resources") ? [resource] : saved }));
  });
  global.fetch = fetchMock;
  queryClient = new QueryClient();
});

// Stops the cache timers, which would otherwise keep Jest running.
afterEach(() => queryClient.clear());

const renderWithClient = (ui: React.ReactNode) =>
  render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);

async function renderRoomForm() {
  renderWithClient(<BookingForm resource={resource} />);
  await screen.findByText(/4 Jan 2099/);
}

const postCalls = () => fetchMock.mock.calls.filter(([, init]) => init?.method === "POST");
const cachedIds = () =>
  queryClient.getQueryData<Booking[]>(MY_BOOKINGS_KEY)?.map((booking) => booking.id);

function submit(start: string, end: string) {
  fireEvent.change(screen.getByLabelText("Start date and time"), { target: { value: start } });
  fireEvent.change(screen.getByLabelText("End date and time"), { target: { value: end } });
  fireEvent.click(screen.getByRole("button", { name: "Confirm booking" }));
}

test("409: shows the booking at once, then restores the list and shows the API message", async () => {
  await renderRoomForm();
  submit("2099-01-05T10:00", "2099-01-05T11:00");

  expect(await screen.findByText(/5 Jan 2099, 10:00 – 11:00/)).toBeInTheDocument();
  expect(cachedIds()).toEqual([expect.stringMatching(/^temporary-/), "existing"]);

  respond(reply(409, { error: { code: "BOOKING_CONFLICT", message: CONFLICT } }));

  expect(await screen.findByText(CONFLICT)).toBeInTheDocument();
  expect(screen.getByRole("alert")).toHaveTextContent("409 — Booking conflict");
  expect(screen.queryByText(/5 Jan 2099/)).not.toBeInTheDocument();
  expect(cachedIds()).toEqual(["existing"]);
});

test("201: replaces the temporary booking with the server's and refetches", async () => {
  await renderRoomForm();
  submit("2099-01-05T10:00", "2099-01-05T11:00");
  await screen.findByText(/5 Jan 2099/);

  const slot = { startTime: "2099-01-05T05:00:00.000Z", endTime: "2099-01-05T06:00:00.000Z" };
  const created: Booking = { id: "created", resource, status: "pending", ...slot };
  saved = [created, existing];
  respond(reply(201, { data: created }));

  expect(await screen.findByText(/Booking requested/)).toBeInTheDocument();
  expect(cachedIds()).toEqual(["created", "existing"]);
  expect(JSON.parse(postCalls()[0][1].body)).toEqual({ resourceId: "room-1", ...slot });
  // Initial load, then the refetch from onSettled
  await waitFor(() => expect(fetchMock.mock.calls.length - postCalls().length).toBe(2));
});

test("422: shows the API's validation message", async () => {
  await renderRoomForm();
  submit("2099-01-05T10:00", "2099-01-05T11:00");
  respond(reply(422, { error: { message: "Start time must be in the future" } }));

  expect(await screen.findByText("Start time must be in the future")).toBeInTheDocument();
  expect(screen.getByRole("alert")).toHaveTextContent("422");
});

test("empty fields and an end before the start are caught without calling the API", async () => {
  await renderRoomForm();
  submit("", "");
  expect(screen.getByText("Choose a start date and time.")).toBeInTheDocument();
  expect(screen.getByText("Choose an end date and time.")).toBeInTheDocument();

  submit("2099-01-05T11:00", "2099-01-05T10:00");
  expect(screen.getByText("The end must be after the start.")).toBeInTheDocument();
  expect(postCalls()).toHaveLength(0);
});

test("dashboard: a booking for a chosen room appears in an empty list, then a 409 removes it", async () => {
  saved = [];
  renderWithClient(<StudentDashboard />);
  await screen.findByRole("option", { name: /Library Study Room A/ });

  submit("2099-01-05T10:00", "2099-01-05T11:00");
  expect(screen.getByText("Choose a study room.")).toBeInTheDocument();
  expect(postCalls()).toHaveLength(0);

  fireEvent.change(screen.getByLabelText("Study room"), { target: { value: "room-1" } });
  submit("2099-01-05T10:00", "2099-01-05T11:00");
  expect(await screen.findByText(/5 Jan 2099, 10:00 – 11:00/)).toBeInTheDocument();
  expect(JSON.parse(postCalls()[0][1].body).resourceId).toBe("room-1");

  respond(reply(409, { error: { code: "BOOKING_CONFLICT", message: CONFLICT } }));
  expect(await screen.findByText(CONFLICT)).toBeInTheDocument();
  expect(screen.queryByText(/5 Jan 2099/)).not.toBeInTheDocument();
});
