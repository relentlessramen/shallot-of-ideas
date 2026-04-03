export function SearchResultsLoading() {
  return (
    <section
      className="mt-10 w-full rounded-2xl border border-app-border bg-app-surface p-8 sm:p-10"
      aria-busy="true"
      aria-label="Loading research results"
    >
      <div className="flex flex-col items-center gap-6">
        <div
          className="h-10 w-10 animate-spin rounded-full border-2 border-app-border border-t-app-accent"
          role="presentation"
        />
        <div className="w-full max-w-md space-y-3 text-center">
          <p className="text-sm font-medium text-app-text">
            Comparing reputable methods
          </p>
          <p className="text-xs text-app-text-muted">
            Researching distinct paradigms, sources, and techniques for your
            dish.
          </p>
        </div>
        <div className="mt-2 w-full max-w-lg space-y-2">
          <div className="h-3 animate-pulse rounded-full bg-app-results-dim/35" />
          <div className="mx-auto h-3 w-5/6 animate-pulse rounded-full bg-app-results-dim/25" />
          <div className="mx-auto h-3 w-4/5 animate-pulse rounded-full bg-app-results-dim/20" />
        </div>
      </div>
    </section>
  );
}
