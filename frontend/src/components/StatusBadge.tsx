import type { BookingStatus } from "@/types/api";

const styles: Record<BookingStatus, string> = {
  pending: "bg-amber-tint text-amber-deep",
  confirmed: "bg-forest text-ivory",
  completed: "bg-sage/45 text-charcoal",
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span
      className={`inline-block rounded-control px-2.5 py-1 text-xs font-semibold capitalize ${styles[status]}`}
    >
      {status}
    </span>
  );
}
