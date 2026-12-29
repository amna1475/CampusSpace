/** Two nested arches: a library doorway inside a campus arcade. */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" aria-hidden="true" className="size-8">
        <path d="M5 28V15a11 11 0 0 1 22 0v13" fill="none" stroke="currentColor" strokeWidth="2.4" />
        <path d="M11.500 28V15.500a4.500 4.500 0 0 1 9 0V28z" className="fill-terracotta" />
        <path d="M2 28h28" stroke="currentColor" strokeWidth="2.4" />
      </svg>
      <span className="translate-y-[0.1em] font-serif text-2xl leading-none font-medium tracking-tight">CampusSpace</span>
    </span>
  );
}
