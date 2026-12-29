"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { requestJson } from "@/lib/http";
import { logIn, openAfterLogin, withCallback } from "@/lib/login";
import { useHydrated } from "@/lib/useHydrated";
import { Alert } from "./Alert";
import { Field } from "./Field";
import { PasswordField } from "./PasswordField";

const MIN_PASSWORD_LENGTH = 8;

/** Creates a student account, then logs in with it. The API checks every rule again. */
export function SignupForm() {
  const callbackUrl = useSearchParams().get("callbackUrl");
  const isHydrated = useHydrated();
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    username?: string;
    password?: string;
    confirm?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const username = String(form.get("username")).trim();
    const password = String(form.get("password"));

    const errors = {
      username: username ? undefined : "Enter a username.",
      password:
        password.length >= MIN_PASSWORD_LENGTH
          ? undefined
          : `Use at least ${MIN_PASSWORD_LENGTH} characters.`,
      confirm: form.get("confirm") === password ? undefined : "The passwords do not match.",
    };
    setError("");
    setFieldErrors(errors);
    if (errors.username || errors.password || errors.confirm) return;

    setIsSubmitting(true);
    let isCreated = false;
    try {
      await requestJson("/api/signup", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
      isCreated = true;
      openAfterLogin(await logIn(username, password), callbackUrl);
    } catch (reason) {
      setError(
        isCreated ? "Your account was created. Please log in to continue." : (reason as Error).message,
      );
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
      <Field
        name="username"
        label="Username"
        hint={
          <>
            We suggest your registration number, such as{" "}
            <span className="whitespace-nowrap">FA23-BCS-001</span>. You can also choose another name.
          </>
        }
        autoComplete="username"
        autoCapitalize="none"
        maxLength={20}
        error={fieldErrors.username}
      />
      <PasswordField autoComplete="new-password" error={fieldErrors.password} />
      <Field
        name="confirm"
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        error={fieldErrors.confirm}
      />
      {error && <Alert tone="error">{error}</Alert>}
      {/* Submitting before React is ready could send the form, password included, in the URL */}
      <button
        type="submit"
        className="btn btn-primary w-full"
        disabled={!isHydrated || isSubmitting}
      >
        {isSubmitting ? "Creating your account…" : "Sign up"}
      </button>
      <p className="text-muted">
        Already have an account?{" "}
        <Link href={withCallback("/login", callbackUrl)} className="link">
          Log in
        </Link>
      </p>
    </form>
  );
}
