export function SearchResultsEmpty() {
  return (
    <section
      className="mt-10 w-full rounded-2xl border border-dashed border-app-border bg-app-surface/50 p-8 sm:p-12"
      aria-label="Search results"
    >
      <div className="mx-auto max-w-md text-center">
        <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-app-accent-muted">
          Shallot Of Ideas
        </p>
        <div className="mx-auto mb-4 mt-3 flex h-12 w-12 items-center justify-center rounded-full border border-app-border bg-app-bg-subtle text-app-text-muted">
          <span className="text-xl leading-none" aria-hidden>
            ◇
          </span>
        </div>
        <h2 className="text-lg font-medium text-app-text sm:text-xl">
          Results will appear here
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-app-text-muted">
          Use the main search for an AI method comparison (3–4 reputable
          approaches to one dish), or search chefs and cookbooks for a standout
          dish demo.
        </p>
        <div className="mt-8 space-y-2" aria-hidden>
          <div className="h-2 rounded-full bg-app-results-dim/40" />
          <div className="mx-auto h-2 w-4/5 rounded-full bg-app-results-dim/30" />
          <div className="mx-auto h-2 w-3/5 rounded-full bg-app-results-dim/25" />
        </div>
      </div>
    </section>
  );
}
