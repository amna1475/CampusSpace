import Link from "next/link";
import { Logo } from "./Logo";

const links = [
  { href: "/", label: "Home" },
  { href: "/resources", label: "Explore Rooms" },
  { href: "/dashboard", label: "My Bookings" },
];

export function Footer() {
  return (
    <footer className="on-dark bg-forest text-ivory">
      <div className="container-page flex flex-col justify-between gap-8 py-10 sm:flex-row sm:items-center">
        <div>
          <Logo />
          <p className="mt-2 text-sm text-sand">Study rooms across campus, booked online.</p>
        </div>
        <ul className="flex flex-wrap gap-x-7 gap-y-3 text-[0.9375rem]">
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className="underline-offset-4 hover:underline">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="border-t border-ivory/20">
        <p className="container-page py-5 text-sm text-sand">Amna Bibi | FA23-BCS-016</p>
      </div>
    </footer>
  );
}
