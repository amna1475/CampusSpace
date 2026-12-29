"use client";

import { CalendarPlus, Clock, MapPin, RotateCw } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { HttpError } from "@/lib/http";
import { roomPhoto } from "@/lib/roomPhotos";
import { formatSlot } from "@/lib/time";
import { useMyBookings } from "@/lib/useMyBookings";
import type { Booking } from "@/types/api";
import { Alert } from "./Alert";
import { BookingForm } from "./BookingForm";
import { StatusBadge } from "./StatusBadge";
import { Summary } from "./Summary";

export function StudentDashboard() {
  const { data: session, status } = useSession();
  const isStudent = session?.user.role === "student";

  return (
    <div className="container-page py-12 lg:py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="text-title">
            {session ? `Welcome back, ${session.user.username}` : "Welcome back"}
          </h1>
          <p className="mt-2 text-lg text-muted">Your study room bookings, past and upcoming.</p>
        </div>
        <Link href="/resources" className="btn btn-primary">
          <CalendarPlus aria-hidden="true" className="size-4" />
          Browse Rooms
        </Link>
      </div>

      {status === "loading" ? (
        <DashboardSkeleton />
      ) : isStudent ? (
        <Bookings />
      ) : session ? (
        <p>
          Staff accounts do not make bookings.{" "}
          <Link href="/staff" className="link">
            Open the Staff Panel
          </Link>
        </p>
      ) : (
        <p>
          <Link href="/login?callbackUrl=/dashboard" className="link">
            Log in
          </Link>{" "}
          to see your bookings.
        </p>
      )}
    </div>
  );
}

function Bookings() {
  const { data: bookings, isPending, isError, error, refetch } = useMyBookings();
  const [now] = useState(() => Date.now());

  if (isPending) return <DashboardSkeleton />;

  if (isError) {
    return (
      <Alert tone="error" title="Your bookings could not be loaded">
        <p>{error.message}</p>
        {error instanceof HttpError && error.status === 401 ? (
          <Link href="/login?callbackUrl=/dashboard" className="link">
            Log in
          </Link>
        ) : (
          <button
            type="button"
            className="btn btn-secondary btn-small mt-3"
            onClick={() => refetch()}
          >
            <RotateCw aria-hidden="true" className="size-4" />
            Try again
          </button>
        )}
      </Alert>
    );
  }

  const isUpcoming = (booking: Booking) =>
    booking.status !== "completed" && Date.parse(booking.endTime) > now;
  const byStart = (a: Booking, b: Booking) => Date.parse(a.startTime) - Date.parse(b.startTime);
  const upcoming = bookings.filter(isUpcoming).sort(byStart);
  const history = bookings.filter((booking) => !isUpcoming(booking)).sort((a, b) => byStart(b, a));
  const count = (status: Booking["status"]) =>
    bookings.filter((booking) => booking.status === status).length;

  return (
    <>
      <Summary
        items={[
          { label: "Upcoming", value: upcoming.length },
          { label: "Pending", value: count("pending") },
          { label: "Confirmed", value: count("confirmed") },
          { label: "Completed", value: count("completed") },
        ]}
      />
      <div className="mt-12 grid items-start gap-12 lg:grid-cols-[1fr_23rem] lg:gap-14">
        <aside className="card p-6 lg:order-1">
          <h2 className="mb-5 text-heading">Book a room</h2>
          <BookingForm />
        </aside>
        <div className="space-y-12">
          <section>
            <h2 className="mb-5 text-heading">Upcoming bookings</h2>
            {upcoming.length === 0 ? (
              <p className="text-muted">
                Nothing coming up. Choose a room and a time, and your request will appear here.
              </p>
            ) : (
              <ul className="space-y-4">
                {upcoming.map((booking) => (
                  <li key={booking.id}>
                    <BookingCard booking={booking} showPhoto />
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section>
            <h2 className="mb-5 text-heading">Booking history</h2>
            {history.length === 0 ? (
              <p className="text-muted">Finished bookings will be listed here.</p>
            ) : (
              <ul className="space-y-4">
                {history.map((booking) => (
                  <li key={booking.id}>
                    <BookingCard booking={booking} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

function BookingCard({ booking, showPhoto }: { booking: Booking; showPhoto?: boolean }) {
  const { resource } = booking;
  const photo = showPhoto && resource ? roomPhoto(resource.name) : null;

  return (
    <article className="card flex overflow-hidden">
      {photo && (
        <Image
          src={photo.src}
          alt=""
          sizes="10rem"
          className="hidden w-40 shrink-0 object-cover sm:block"
        />
      )}
      <div className="min-w-0 flex-1 p-5">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <h3 className="text-xl leading-tight">
            {resource ? (
              <Link
                href={`/resources/${resource.id}`}
                className="underline-offset-4 hover:underline"
              >
                {resource.name}
              </Link>
            ) : (
              "Room no longer available"
            )}
          </h3>
          <StatusBadge status={booking.status} />
        </div>
        {resource && (
          <p className="mt-3 flex items-start gap-2 text-sm text-muted">
            <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-terracotta" />
            {resource.location}
          </p>
        )}
        <p className="mt-1.5 flex items-start gap-2 text-sm">
          <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-terracotta" />
          <span>{formatSlot(booking.startTime, booking.endTime)}</span>
        </p>
      </div>
    </article>
  );
}

function DashboardSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading your bookings…</span>
      <div aria-hidden="true" className="space-y-4">
        <div className="skeleton h-18" />
        <div className="skeleton mt-12 h-32" />
        <div className="skeleton h-32" />
      </div>
    </div>
  );
}
