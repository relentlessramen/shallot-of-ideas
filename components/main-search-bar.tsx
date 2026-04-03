"use client";

import { useAppTheme } from "./theme-provider";

type Props = {
  onSearch: (query: string) => void | Promise<void>;
  disabled?: boolean;
};

export function MainSearchBar({ onSearch, disabled }: Props) {
  const { theme } = useAppTheme();
  const placeholder =
    theme === "bbq"
      ? "Search for BBQ recipes..."
      : "Search recipes, dishes, ingredients...";

  return (
    <div className="w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const data = new FormData(form);
          const query = String(data.get("recipe") ?? "").trim();
          console.log("MainSearchBar: form submitted with", query);
          void Promise.resolve(onSearch(query));
        }}
      >
        <label htmlFor="recipe-search" className="sr-only">
          Search recipes
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
          <div className="relative min-w-0 flex-1">
            <span
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-app-text-muted"
              aria-hidden
            >
              <SearchIcon className="h-5 w-5" />
            </span>
            <input
              id="recipe-search"
              type="search"
              name="recipe"
              placeholder={placeholder}
              autoComplete="off"
              disabled={disabled}
              enterKeyHint="search"
              className="w-full rounded-2xl border border-app-border bg-app-input-bg py-4 pl-12 pr-4 text-base text-app-text shadow-sm placeholder:text-app-placeholder transition-[border-color,box-shadow] focus:border-app-accent-muted focus:outline-none focus:ring-2 focus:ring-app-ring/30 disabled:cursor-not-allowed disabled:opacity-60 sm:text-lg"
            />
          </div>
          <button
            type="submit"
            disabled={disabled}
            className="shrink-0 rounded-2xl border border-app-border bg-app-accent px-6 py-4 text-sm font-medium text-app-accent-contrast transition-colors hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-ring disabled:cursor-not-allowed disabled:opacity-50 sm:py-0"
          >
            Search
          </button>
        </div>
      </form>
    </div>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
      />
    </svg>
  );
}
