"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { logIn, openAfterLogin, withCallback } from "@/lib/login";
import { useHydrated } from "@/lib/useHydrated";
import { Alert } from "./Alert";
import { Field } from "./Field";
import { PasswordField } from "./PasswordField";

export function LoginForm() {
  const callbackUrl = useSearchParams().get("callbackUrl");
  const isHydrated = useHydrated();
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ username?: string; password?: string }>({});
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
      openAfterLogin(await logIn(username, password), callbackUrl);
    } catch (reason) {
      setError((reason as Error).message);
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
      <Field name="username" label="Username" autoComplete="username" error={fieldErrors.username} />
      <PasswordField autoComplete="current-password" error={fieldErrors.password} />
      {error && <Alert tone="error">{error}</Alert>}
      {/* Submitting before React is ready could send the form, password included, in the URL */}
      <button
        type="submit"
        className="btn btn-primary w-full"
        disabled={!isHydrated || isSubmitting}
      >
        {isSubmitting ? "Logging in…" : "Log in"}
      </button>
      <p className="text-muted">
        New student?{" "}
        <Link href={withCallback("/signup", callbackUrl)} className="link">
          Sign up
        </Link>
      </p>
    </form>
  );
}
