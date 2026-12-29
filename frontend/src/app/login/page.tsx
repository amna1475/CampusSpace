import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import libraryShelves from "@/assets/photos/library-shelves.jpg";
import { LoginForm } from "@/components/LoginForm";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <div className="grid flex-1 lg:grid-cols-2">
      <div className="relative h-52 lg:h-auto lg:min-h-[40rem]">
        <Image
          src={libraryShelves}
          alt="Library shelves lit by hanging bulbs"
          fill
          placeholder="blur"
          preload
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
        <div className="absolute bottom-10 left-10 hidden w-88 rounded-card border border-sand bg-paper p-8 text-forest shadow-float lg:block">
          <Logo />
          <p className="mt-5 font-serif text-[1.75rem] leading-tight text-balance">
            A quiet table is waiting for you.
          </p>
          <p className="mt-3 text-muted">Log in to book study rooms and keep track of your requests.</p>
        </div>
      </div>

      <div className="flex items-center justify-center px-gutter py-12 lg:py-16">
        <div className="w-full max-w-sm">
          <h1 className="text-title">Welcome back</h1>
          <p className="mt-2 text-muted">Use your campus username and password.</p>
          {/* The form reads ?callbackUrl= in the browser, so the rest of the page can stay static. */}
          <Suspense fallback={<p className="mt-8">Loading…</p>}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
