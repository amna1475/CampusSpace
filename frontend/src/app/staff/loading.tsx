export default function Loading() {
  return (
    <div role="status" className="container-page py-12 lg:py-16">
      <span className="sr-only">Loading bookings…</span>
      <div aria-hidden="true" className="space-y-5">
        <div className="skeleton h-11 w-72 max-w-full" />
        <div className="skeleton h-18" />
        <div className="skeleton h-96" />
      </div>
    </div>
  );
}
