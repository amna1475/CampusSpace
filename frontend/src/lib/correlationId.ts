export const CORRELATION_HEADER = "x-correlation-id";

/** Reuses the caller's ID when it is well formed (same rule as the Express API), else makes a UUID. */
export function correlationIdFrom(headers: Headers): string {
  const incoming = headers.get(CORRELATION_HEADER);
  return incoming && /^[\w-]{1,64}$/.test(incoming) ? incoming : crypto.randomUUID();
}
