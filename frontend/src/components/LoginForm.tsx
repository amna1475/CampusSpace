"use client";

import { Eye, EyeOff } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { useState } from "react";
import { useHydrated } from "@/lib/useHydrated";
import { Alert } from "./Alert";
import { Field } from "./Field";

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

export function LoginForm() {
  const callbackUrl = useSearchParams().get("callbackUrl");
  const isHydrated = useHydrated();
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ username?: string; password?: string }>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const username = String(form.get("username")).trim();
    const password = String(form.get("password"));

    setError("");
    setFieldErrors({
      username: username ? undefined : "Enter your username.",
      password: password ? undefined : "Enter your password.",
    });
    if (!username || !password) return;

    setIsSubmitting(true);

    try {
      // NextAuth also answers "ok" when it rejects an outdated CSRF token, which can happen on a
      // first visit. Only a session proves the login, so try once more without one.
      for (let attempt = 1; attempt <= 2; attempt++) {
        const result = await signIn("credentials", { redirect: false, username, password });
        if (!result?.ok) {
          setError(
            result?.error === "CredentialsSignin"
              ? "Incorrect username or password."
              : "Login is unavailable right now. Please try again.",
          );
          setIsSubmitting(false);
          return;
        }

        const session = await getSession();
        if (session) {
          // A full page load, not router.push: links prefetched while logged out have cached
          // their redirect to /login, and this also discards any previous user's data.
          window.location.assign(
            safeUrl(callbackUrl) ?? (session.user.role === "staff" ? "/staff" : "/dashboard"),
          );
          return;
        }
      }
      setError("Login could not be completed. Please try again.");
      setIsSubmitting(false);
    } catch {
      setError("Login is unavailable right now. Please try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
      <Field name="username" label="Username" autoComplete="username" error={fieldErrors.username} />
      <Field
        name="password"
        label="Password"
        type={showPassword ? "text" : "password"}
        autoComplete="current-password"
        error={fieldErrors.password}
        action={
          <button
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword(!showPassword)}
            className="flex size-9 items-center justify-center rounded-control text-muted hover:text-charcoal"
          >
            {showPassword ? (
              <EyeOff aria-hidden="true" className="size-5" />
            ) : (
              <Eye aria-hidden="true" className="size-5" />
            )}
          </button>
        }
      />
      {error && <Alert tone="error">{error}</Alert>}
      {/* Submitting before React is ready could send the form, password included, in the URL */}
      <button
        type="submit"
        className="btn btn-primary w-full"
        disabled={!isHydrated || isSubmitting}
      >
        {isSubmitting ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
