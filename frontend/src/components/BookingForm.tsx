"use client";

import Link from "next/link";
import { useState } from "react";
import { HttpError } from "@/lib/http";
import { campusTimeToIso, formatSlot } from "@/lib/time";
import { useCreateBooking } from "@/lib/useCreateBooking";
import { useHydrated } from "@/lib/useHydrated";
import { useMyBookings } from "@/lib/useMyBookings";
import { useRooms } from "@/lib/useRooms";
import type { Resource } from "@/types/api";
import { Alert } from "./Alert";
import { Field } from "./Field";
import { RoomSelect } from "./RoomSelect";
import { StatusBadge } from "./StatusBadge";

const ERROR_TITLES: Record<number, string> = {
  401: "Please log in again",
  409: "409 — Booking conflict",
  422: "422 — Check your booking details",
};

/** Books the given room, or lets the student choose one when no room is given. */
export function BookingForm({ resource }: { resource?: Resource }) {
  const [fieldErrors, setFieldErrors] = useState<{ room?: string; start?: string; end?: string }>({});
  const { data: bookings } = useMyBookings();
  const { data: rooms } = useRooms(!resource);
  const isHydrated = useHydrated();
  const createBooking = useCreateBooking();
  const roomBookings = resource
    ? (bookings?.filter((booking) => booking.resource?.id === resource.id) ?? [])
    : [];

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const start = String(data.get("start"));
    const end = String(data.get("end"));
    const room = resource ?? rooms?.find(({ id }) => id === data.get("room"));

    createBooking.reset();
    const errors = {
      room: room ? undefined : "Choose a study room.",
      start: start ? undefined : "Choose a start date and time.",
      end: !end
        ? "Choose an end date and time."
        : start && end <= start
          ? "The end must be after the start."
          : undefined,
    };
    setFieldErrors(errors);
    if (!room || errors.start || errors.end) return;

    createBooking.mutate(
      { resource: room, startTime: campusTimeToIso(start), endTime: campusTimeToIso(end) },
      { onSuccess: () => form.reset() },
    );
  }

  const { error } = createBooking;
  const status = error instanceof HttpError ? error.status : 0;

  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {!resource && <RoomSelect error={fieldErrors.room} />}
        <Field
          name="start"
          label="Start date and time"
          type="datetime-local"
          error={fieldErrors.start}
        />
        <Field name="end" label="End date and time" type="datetime-local" error={fieldErrors.end} />

        {error && (
          <Alert tone="error" title={ERROR_TITLES[status] ?? "Booking failed"}>
            <p>{error.message}</p>
            {status === 401 && (
              <Link href={`/login?callbackUrl=${resource ? `/resources/${resource.id}` : "/dashboard"}`} className="link">
                Log in
              </Link>
            )}
          </Alert>
        )}
        {createBooking.isSuccess && (
          <Alert tone="success" title="Booking requested">
            <p>
              Staff will confirm it.
              {resource && (
                <>
                  {" "}
                  Follow its status in{" "}
                  <Link href="/dashboard" className="link">
                    your bookings
                  </Link>
                  .
                </>
              )}
            </p>
          </Alert>
        )}

        <button
          type="submit"
          className="btn btn-primary w-full"
          disabled={!isHydrated || createBooking.isPending}
        >
          {createBooking.isPending ? "Booking…" : "Confirm booking"}
        </button>
        <p className="text-sm text-muted">Times are campus time (Pakistan, UTC+5).</p>
      </form>

      {roomBookings.length > 0 && (
        <section className="mt-6 border-t border-sand pt-5">
          <h3 className="text-lg">Your bookings for this room</h3>
          <ul className="mt-3 max-h-72 space-y-3 overflow-y-auto text-sm">
            {roomBookings.map((booking) => (
              <li key={booking.id} className="flex items-center justify-between gap-3">
                {formatSlot(booking.startTime, booking.endTime)}
                <StatusBadge status={booking.status} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
