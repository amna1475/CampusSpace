"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { requestJson } from "@/lib/http";
import { formatSlot } from "@/lib/time";
import { useHydrated } from "@/lib/useHydrated";
import type { BookingStatus, StaffBooking } from "@/types/api";
import { Alert } from "./Alert";
import { Pagination } from "./Pagination";
import { SearchField } from "./SearchField";
import { StatusBadge } from "./StatusBadge";

const ROWS_PER_PAGE = 10;
const FILTERS = ["all", "pending", "confirmed", "completed"] as const;
const NEXT_STEP: Partial<Record<BookingStatus, { status: BookingStatus; label: string }>> = {
  pending: { status: "confirmed", label: "Confirm" },
  confirmed: { status: "completed", label: "Mark completed" },
};

const roomName = (booking: StaffBooking) => booking.resource?.name ?? "Room no longer available";
const studentName = (booking: StaffBooking) => booking.user?.username ?? "Deleted user";

/** Searches and filters the bookings that the staff page loaded on the server. */
export function StaffBookings({ bookings }: { bookings: StaffBooking[] }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [requestedPage, setPage] = useState(1);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const term = search.trim().toLowerCase();
  const matches = bookings.filter(
    (booking) =>
      (filter === "all" || booking.status === filter) &&
      [roomName(booking), booking.resource?.location ?? "", studentName(booking)].some((text) =>
        text.toLowerCase().includes(term),
      ),
  );
  const totalPages = Math.max(1, Math.ceil(matches.length / ROWS_PER_PAGE));
  const page = Math.min(requestedPage, totalPages);
  const rows = matches.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE);

  return (
    <>
      <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="w-full max-w-md">
          <SearchField
            label="Search bookings"
            placeholder="Room, building or student"
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
          />
        </div>
        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
          {FILTERS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={filter === option}
              onClick={() => {
                setFilter(option);
                setPage(1);
              }}
              className="min-h-11 rounded-control border border-field px-4 text-sm font-semibold capitalize hover:bg-sage-tint aria-pressed:border-forest aria-pressed:bg-forest aria-pressed:text-ivory"
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {message && (
        <div className="mt-5">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}

      {/* Below the lg breakpoint each row becomes a card, so roles keep the table semantics */}
      <table role="table" className="card mt-5 block w-full text-left lg:table lg:border-separate lg:border-spacing-0">
        <caption className="sr-only">Bookings</caption>
        <thead role="rowgroup" className="sr-only lg:not-sr-only lg:table-header-group">
          <tr role="row" className="text-sm text-muted">
            {["Room", "Student", "Time", "Status", "Action"].map((heading) => (
              <th
                key={heading}
                role="columnheader"
                scope="col"
                className="px-5 py-3.5 font-semibold"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block lg:table-row-group">
          {rows.map((booking) => (
            <BookingRow key={booking.id} booking={booking} onResult={setMessage} />
          ))}
          {rows.length === 0 && (
            <tr role="row" className="block lg:table-row">
              <td role="cell" colSpan={5} className="block px-5 py-10 text-muted lg:table-cell lg:border-t lg:border-sand">
                {bookings.length === 0
                  ? "No bookings have been made yet."
                  : "No bookings match your search and filter."}
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="mt-8">
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>
    </>
  );
}

interface BookingRowProps {
  booking: StaffBooking;
  onResult: (message: { tone: "success" | "error"; text: string }) => void;
}

function BookingRow({ booking, onResult }: BookingRowProps) {
  const router = useRouter();
  const [isRefreshing, startRefresh] = useTransition();
  const update = useMutation({
    mutationFn: (status: BookingStatus) =>
      requestJson(`/api/bookings/${booking.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    onSuccess: (_result, status) => {
      onResult({
        tone: "success",
        text: `${roomName(booking)} for ${studentName(booking)} is now ${status}.`,
      });
      // The list is rendered on the server, so refreshing the route reloads it.
      startRefresh(() => router.refresh());
    },
    onError: (error) => {
      onResult({ tone: "error", text: error.message });
      // Another staff member may have changed the booking already.
      router.refresh();
    },
  });

  const isHydrated = useHydrated();
  const isSaving = update.isPending || isRefreshing;
  const next = NEXT_STEP[booking.status];
  const cell = "block lg:table-cell lg:border-t lg:border-sand lg:px-5 lg:py-4 lg:align-middle";

  return (
    <tr
      role="row"
      className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 border-b border-sand p-5 last:border-0 lg:table-row lg:border-0"
    >
      <td role="cell" className={cell}>
        <span className="font-serif text-lg leading-tight font-medium text-forest">
          {roomName(booking)}
        </span>
        <span className="block text-sm text-muted">{booking.resource?.location}</span>
      </td>
      <td role="cell" className={`${cell} order-1 col-span-2 text-[0.9375rem]`}>
        <span className="text-muted lg:hidden">Student: </span>
        {studentName(booking)}
      </td>
      <td role="cell" className={`${cell} order-1 col-span-2 text-[0.9375rem]`}>
        {formatSlot(booking.startTime, booking.endTime)}
      </td>
      <td role="cell" className={cell}>
        {/* While saving, show the requested status; after an error, the real one returns. */}
        <StatusBadge status={isSaving && update.variables ? update.variables : booking.status} />
      </td>
      <td role="cell" className={`${cell} order-1 col-span-2 pt-1`}>
        {next ? (
          <button
            type="button"
            className="btn btn-secondary btn-small whitespace-nowrap"
            disabled={!isHydrated || isSaving}
            onClick={() => update.mutate(next.status)}
          >
            {next.label}
          </button>
        ) : (
          <span className="text-sm text-muted">No further action</span>
        )}
      </td>
    </tr>
  );
}
