"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Field } from "./Field";

/** The password input, with a button that shows or hides what was typed. */
export function PasswordField(props: { autoComplete: string; error?: string }) {
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? EyeOff : Eye;

  return (
    <Field
      name="password"
      label="Password"
      type={isVisible ? "text" : "password"}
      action={
        <button
          type="button"
          aria-label={isVisible ? "Hide password" : "Show password"}
          onClick={() => setIsVisible(!isVisible)}
          className="flex size-9 items-center justify-center rounded-control text-muted hover:text-charcoal"
        >
          <Icon aria-hidden="true" className="size-5" />
        </button>
      }
      {...props}
    />
  );
}
