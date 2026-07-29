"use client";

import { useEffect } from "react";
import Link from "next/link";
import PageIntro from "@/components/PageIntro";

// Route-level error boundary. Next renders this client component when an
// uncaught error is thrown while rendering a route segment, replacing the
// default unstyled "Application error" screen with a recoverable UI.
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface the error for debugging; production digests also land server-side.
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-1 flex-col items-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full max-w-4xl flex-col gap-6 p-6 sm:px-8">
        <PageIntro
          title="Something went wrong."
          description="An unexpected error interrupted this page. You can try again, or head back to the start."
        />
        <div className="flex flex-wrap gap-3">
          <button
            onClick={reset}
            className="flex h-11 items-center justify-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-colors hover:opacity-90"
          >
            Try again
          </button>
          <Link
            href="/"
            className="flex h-11 items-center justify-center rounded-full border border-zinc-200 bg-white px-5 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:text-black dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-50"
          >
            Go home
          </Link>
        </div>
      </main>
    </div>
  );
}
