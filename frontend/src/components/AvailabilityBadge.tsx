/** Whether a room is free at the moment, as calculated by the API from its bookings. */
export function AvailabilityBadge({ available }: { available: boolean }) {
  return (
    <span
      className={`inline-block shrink-0 rounded-control px-2.5 py-1 text-xs font-semibold ${
        available ? "bg-sage-tint text-forest" : "bg-terracotta-tint text-terracotta-deep"
      }`}
    >
      {available ? "Available now" : "In use now"}
    </span>
  );
}
