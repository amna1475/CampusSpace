import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { MessagePage } from "@/components/MessagePage";
import { StaffBookings } from "@/components/StaffBookings";
import { Summary } from "@/components/Summary";
import { authedApiFetch } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import type { BookingStatus, Paginated, StaffBooking } from "@/types/api";

export const metadata: Metadata = { title: "Manage bookings" };

// SSR: the role check and the bookings are handled on the server for every request.
export const dynamic = "force-dynamic";

const LOGIN_URL = "/login?callbackUrl=/staff";

const PAGE_LIMIT = 50;
const MAX_PAGES = 10;

async function getPage(page: number): Promise<Paginated<StaffBooking>> {
  const res = await authedApiFetch(`/bookings?page=${page}&limit=${PAGE_LIMIT}`);
  if (res.status === 401) redirect(LOGIN_URL);
  if (!res.ok) throw new Error(`API responded with ${res.status}`);
  return res.json();
}

/** Loads every page, up to a limit, so that totals, search and filters cover all bookings. */
async function getAllBookings() {
  const first = await getPage(1);
  const pageCount = Math.min(first.meta.totalPages, MAX_PAGES);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) => getPage(index + 2)),
  );
  return { bookings: [first, ...rest].flatMap(({ data }) => data), total: first.meta.total };
}

export default async function StaffPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect(LOGIN_URL);
  if (session.user.role !== "staff") {
    return (
      <MessagePage title="Staff only" text="Your account cannot manage bookings.">
        <Link href="/dashboard" className="btn btn-primary">
          Go to your bookings
        </Link>
      </MessagePage>
    );
  }

  const { bookings, total } = await getAllBookings();
  const count = (status: BookingStatus) =>
    bookings.filter((booking) => booking.status === status).length;

  return (
    <div className="container-page py-12 lg:py-16">
      <h1 className="text-title">Staff dashboard</h1>
      <p className="mt-2 mb-8 text-lg text-muted">
        Confirm requests, then mark them completed once the room has been used.
      </p>
      <Summary
        items={[
          { label: "All bookings", value: total },
          { label: "Pending", value: count("pending") },
          { label: "Confirmed", value: count("confirmed") },
          { label: "Completed", value: count("completed") },
        ]}
      />
      {bookings.length < total && (
        <p className="mt-4 text-sm text-muted">
          The list and status totals cover the {bookings.length} bookings with the latest start
          times.
        </p>
      )}
      <StaffBookings bookings={bookings} />
    </div>
  );
}
