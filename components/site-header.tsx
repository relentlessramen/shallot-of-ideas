import Image from "next/image";
import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-app-border bg-app-surface/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="Shallot Of Ideas home"
          className="min-w-0 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-ring"
        >
          <div className="flex min-w-0 items-center gap-3">
            <Image
              src="/logo.jpeg"
              alt=""
              width={40}
              height={40}
              priority
              className="h-10 w-10 shrink-0 rounded-md object-contain"
            />
            <span className="truncate text-xl font-semibold tracking-tight text-app-text">
              Shallot Of Ideas
            </span>
          </div>
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/library"
            className="rounded-full border border-app-border bg-transparent px-3 py-2 text-sm font-medium text-app-text transition-colors hover:border-app-border-strong hover:bg-app-bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-ring sm:px-4"
          >
            Go to Library
          </Link>
          <button
            type="button"
            className="rounded-full border border-app-border bg-transparent px-3 py-2 text-sm font-medium text-app-text transition-colors hover:border-app-border-strong hover:bg-app-bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-ring sm:px-4"
          >
            Login
          </button>
        </div>
      </div>
    </header>
  );
}
