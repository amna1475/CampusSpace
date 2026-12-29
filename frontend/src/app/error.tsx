"use client";

import { useRouter } from "next/navigation";
import { startTransition } from "react";
import { MessagePage } from "@/components/MessagePage";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter();

  return (
    <MessagePage
      title="This page could not be loaded"
      text="The booking service may be starting up. Please try again."
    >
      <button
        type="button"
        className="btn btn-primary"
        onClick={() =>
          startTransition(() => {
            router.refresh();
            reset();
          })
        }
      >
        Try again
      </button>
    </MessagePage>
  );
}
