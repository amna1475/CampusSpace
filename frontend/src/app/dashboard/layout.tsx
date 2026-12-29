import type { Metadata } from "next";

// Metadata cannot be exported from the page itself, which is a Client Component.
export const metadata: Metadata = { title: "My Bookings" };

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
