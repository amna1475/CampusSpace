"use client";

import { LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useState } from "react";
import { Logo } from "./Logo";

// Reads the session in the browser. Reading it on the server here would make every page
// dynamic, including the static (SSG) and ISR ones.
export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [isOpen, setIsOpen] = useState(false);

  const links = [
    { href: "/", label: "Home" },
    { href: "/resources", label: "Explore Rooms" },
    { href: "/dashboard", label: "My Bookings" },
    ...(session?.user.role === "staff" ? [{ href: "/staff", label: "Staff Panel" }] : []),
  ];
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="border-b border-sand bg-ivory">
      <nav
        aria-label="Main"
        className="container-page flex min-h-18 flex-wrap items-center justify-between gap-x-12"
      >
        <Link href="/" className="text-forest" onClick={() => setIsOpen(false)}>
          <Logo />
        </Link>

        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls="main-menu"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          onClick={() => setIsOpen(!isOpen)}
          className="-mr-2 flex size-11 items-center justify-center rounded-control text-forest lg:hidden"
        >
          {isOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>

        <div
          id="main-menu"
          className={`w-full pb-5 lg:flex lg:w-auto lg:flex-1 lg:items-center lg:justify-between lg:gap-8 lg:pb-0 ${isOpen ? "block" : "hidden"}`}
        >
          <ul className="lg:flex lg:gap-7">
            {links.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setIsOpen(false)}
                  aria-current={isActive(href) ? "page" : undefined}
                  className="block border-l-2 border-transparent py-3 pl-3 text-[0.9375rem] font-medium text-muted hover:text-forest aria-[current=page]:border-forest aria-[current=page]:font-semibold aria-[current=page]:text-forest lg:flex lg:h-18 lg:items-center lg:border-b-2 lg:border-l-0 lg:px-0 lg:pt-3.5"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-3 flex min-h-11 items-center gap-3 border-t border-sand pt-4 lg:mt-0 lg:border-0 lg:pt-0">
            {status === "authenticated" && (
              <>
                <span
                  aria-hidden="true"
                  className="flex size-9 items-center justify-center rounded-full bg-sage text-xs font-bold text-forest-deep"
                >
                  {session.user.username.slice(0, 2).toUpperCase()}
                </span>
                <span className="text-sm font-medium lg:inline">
                  {session.user.username}
                </span>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="btn btn-secondary btn-small ml-auto lg:ml-0"
                >
                  <LogOut aria-hidden="true" className="size-4" />
                  Logout
                </button>
              </>
            )}
            {status === "unauthenticated" && (
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="btn btn-primary btn-small"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
