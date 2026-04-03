export function StarSearchLoading() {
  return (
    <section
      className="mt-10 w-full overflow-hidden rounded-2xl border border-app-border bg-gradient-to-br from-app-surface via-app-bg-subtle/80 to-app-surface p-8 sm:p-10"
      aria-busy="true"
      aria-label="Finding standout recipe"
    >
      <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:gap-12">
        <div className="flex flex-1 flex-col items-center gap-5 lg:items-start">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-app-border bg-app-input-bg shadow-inner">
            <span
              className="h-8 w-8 animate-pulse rounded-full bg-app-accent/40"
              role="presentation"
            />
          </div>
          <div className="w-full max-w-sm space-y-2 text-center lg:text-left">
            <div className="mx-auto h-3 w-40 animate-pulse rounded-full bg-app-results-dim/45 lg:mx-0" />
            <div className="mx-auto h-3 w-56 animate-pulse rounded-full bg-app-results-dim/35 lg:mx-0" />
          </div>
          <div className="flex items-center gap-3 text-sm text-app-text-muted">
            <span
              className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-app-border border-t-app-accent"
              aria-hidden
            />
            <span>Tracing the standout dish…</span>
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-3">
          <div className="h-24 animate-pulse rounded-xl bg-app-results-dim/25" />
          <div className="h-4 w-3/4 animate-pulse rounded-full bg-app-results-dim/30" />
          <div className="h-4 w-full animate-pulse rounded-full bg-app-results-dim/20" />
          <div className="h-4 w-5/6 animate-pulse rounded-full bg-app-results-dim/18" />
        </div>
      </div>
    </section>
  );
}
