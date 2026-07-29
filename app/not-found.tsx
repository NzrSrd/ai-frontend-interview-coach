import Link from "next/link";
import PageIntro from "@/components/PageIntro";

// Branded 404, rendered by Next for unmatched routes (and any notFound() call).
export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full max-w-4xl flex-col gap-6 p-6 sm:px-8">
        <PageIntro
          title="Page not found."
          description="The page you're looking for doesn't exist or may have moved."
        />
        <Link
          href="/"
          className="flex h-11 w-fit items-center justify-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-colors hover:opacity-90"
        >
          Back to practice
        </Link>
      </main>
    </div>
  );
}
