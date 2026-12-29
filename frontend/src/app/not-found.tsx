import type { Metadata } from "next";
import Link from "next/link";
import { MessagePage } from "@/components/MessagePage";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <MessagePage
      title="404: Page not found"
      text="This page or study room does not exist. It may have been removed, or the address may be wrong."
    >
      <Link href="/resources" className="btn btn-primary">
        Explore Study Rooms
      </Link>
    </MessagePage>
  );
}
