import type { Metadata } from "next";
import { AuthLayout } from "@/components/AuthLayout";
import { SignupForm } from "@/components/SignupForm";

export const metadata: Metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <AuthLayout title="Create your account" text="For students who want to book study rooms.">
      <SignupForm />
    </AuthLayout>
  );
}
