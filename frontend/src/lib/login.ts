import type { Session } from "next-auth";
import { getSession, signIn } from "next-auth/react";

/** Logs in from the browser. Throws an error with a message for the user if that fails. */
export async function logIn(username: string, password: string): Promise<Session> {
  // NextAuth also answers "ok" when it rejects an outdated CSRF token, which can happen on a
  // first visit. Only a session proves the login, so try once more without one.
  for (let attempt = 1; attempt <= 2; attempt++) {
    const result = await signIn("credentials", { redirect: false, username, password }).catch(
      () => undefined,
    );
    if (!result?.ok) {
      throw new Error(
        result?.error === "CredentialsSignin"
          ? "Incorrect username or password."
          : "Login is unavailable right now. Please try again.",
      );
    }
    const session = await getSession();
    if (session) return session;
  }
  throw new Error("Login could not be completed. Please try again.");
}

/** Returns callbackUrl only when it points to this site, to prevent open redirects. */
function safeUrl(callbackUrl: string | null) {
  if (!callbackUrl) return null;
  try {
    const url = new URL(callbackUrl, window.location.origin);
    return url.origin === window.location.origin ? url.href : null;
  } catch {
    return null;
  }
}

/** Opens the page the visitor came for, or the start page of their role. */
export function openAfterLogin(session: Session, callbackUrl: string | null) {
  // A full page load, not router.push: links prefetched while logged out have cached
  // their redirect to /login, and this also discards any previous user's data.
  window.location.assign(
    safeUrl(callbackUrl) ?? (session.user.role === "staff" ? "/staff" : "/dashboard"),
  );
}

/** Keeps callbackUrl when switching between the login and signup pages. */
export const withCallback = (path: string, callbackUrl: string | null) =>
  callbackUrl ? `${path}?${new URLSearchParams({ callbackUrl })}` : path;
