import Image from "next/image";
import { Suspense } from "react";
import libraryShelves from "@/assets/photos/library-shelves.jpg";
import { Logo } from "./Logo";

interface AuthLayoutProps {
  title: string;
  text: string;
  /** The form. It reads ?callbackUrl= in the browser, so the rest of the page can stay static. */
  children: React.ReactNode;
}

/** Shared layout of the login and signup pages: a photo beside the form. */
export function AuthLayout({ title, text, children }: AuthLayoutProps) {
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
          <h1 className="text-title">{title}</h1>
          <p className="mt-2 text-muted">{text}</p>
          <Suspense fallback={<p className="mt-8">Loading…</p>}>{children}</Suspense>
        </div>
      </div>
    </div>
  );
}
