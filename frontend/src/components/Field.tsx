type FieldProps = {
  name: string;
  label: string;
  error?: string;
  /** Shown inside the input's right edge, for example a show-password button */
  action?: React.ReactNode;
} & React.ComponentProps<"input">;

/** A labelled input with an accessible validation message. */
export function Field({ name, label, error, action, ...input }: FieldProps) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-semibold">
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          id={name}
          name={name}
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${name}-error` : undefined}
          className={`input ${action ? "pr-12" : ""}`}
          {...input}
        />
        {action && <div className="absolute inset-y-0 right-0 flex items-center pr-1">{action}</div>}
      </div>
      {error && (
        <p id={`${name}-error`} className="mt-1.5 text-sm text-terracotta-deep">
          {error}
        </p>
      )}
    </div>
  );
}
