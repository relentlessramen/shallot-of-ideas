import type { ComparisonSource } from "@/lib/mockData";

function StarRow({ rating }: { rating: number }) {
  const full = Math.min(5, Math.max(0, Math.round(rating)));
  return (
    <span className="text-app-accent-muted" aria-label={`${full} out of 5 stars`}>
      {"★".repeat(full)}
      <span className="text-app-border-strong">{"★".repeat(5 - full)}</span>
    </span>
  );
}

type Props = {
  sources: [ComparisonSource, ComparisonSource, ComparisonSource];
};

export function SourceCredits({ sources }: Props) {
  return (
    <div className="w-full">
      <h3 className="mb-4 text-xs font-medium uppercase tracking-[0.25em] text-app-text-muted">
        Sources
      </h3>
      <ul className="grid gap-4 sm:grid-cols-3">
        {sources.map((s) => (
          <li
            key={s.id}
            className="rounded-xl border border-app-border bg-app-bg-subtle/40 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium text-app-text">{s.name}</span>
              <StarRow rating={s.starRating} />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-app-text-muted">
              {s.reviewSummary}
            </p>
            <a
              href={s.link}
              className="mt-3 inline-block text-xs font-medium text-app-accent underline-offset-4 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              View source
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
