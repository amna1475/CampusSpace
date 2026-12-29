/** Decorative line drawing of a campus arcade, echoing the arches in the logo. */
export function Arcade({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 84"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
    >
      <path d="M0 6h420M0 12h420M0 83h420" />
      {[0, 1, 2, 3, 4, 5].map((index) => (
        <g key={index} transform={`translate(${index * 70})`}>
          <path d="M9 83V47a26 26 0 0 1 52 0v36M16 83V47a19 19 0 0 1 38 0v36" />
        </g>
      ))}
    </svg>
  );
}
