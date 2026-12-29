export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Browser-side JSON request to this app's own Route Handlers. */
export async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const body = await res.json().catch(() => null);

  if (!res.ok) {
    throw new HttpError(res.status, body?.error?.message ?? "Something went wrong. Please try again.");
  }
  return body as T;
}
