/** A compact row of figures, always calculated from loaded data. */
export function Summary({ items }: { items: { label: string; value: number }[] }) {
  return (
    <dl className="card grid grid-cols-2 gap-px overflow-hidden bg-sand sm:grid-cols-4">
      {items.map(({ label, value }) => (
        <div key={label} className="flex items-center justify-between gap-3 bg-paper px-5 py-4">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="font-serif translate-y-[0.08em] text-3xl leading-none font-medium text-forest">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
