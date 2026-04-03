import Link from "next/link";
import { BbqThemeToggle } from "./bbq-theme-toggle";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-app-border bg-app-footer-bg">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 py-6 sm:flex-row sm:px-6 lg:px-8">
        <nav aria-label="Footer">
          <Link
            href="/library"
            className="text-sm font-medium text-app-text-muted underline-offset-4 transition-colors hover:text-app-text hover:underline"
          >
            Library
          </Link>
        </nav>
        <div className="flex items-center gap-6">
          <p className="text-xs text-app-text-muted">
            Shallot Of Ideas
          </p>
          <BbqThemeToggle />
        </div>
      </div>
    </footer>
  );
}
