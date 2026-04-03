import type { ComparisonMatrixRow, ComparisonSource } from "@/lib/mockData";

type Props = {
  sources: [ComparisonSource, ComparisonSource, ComparisonSource];
  matrix: ComparisonMatrixRow[];
};

export function ComparisonMatrix({ sources, matrix }: Props) {
  return (
    <div className="w-full">
      <h3 className="mb-4 text-xs font-medium uppercase tracking-[0.25em] text-app-text-muted">
        Comparison matrix
      </h3>

      <div className="overflow-x-auto rounded-xl border border-app-border bg-app-surface shadow-sm">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-app-border bg-app-bg-subtle/80">
              <th
                scope="col"
                className="sticky left-0 z-10 min-w-[140px] bg-app-bg-subtle/95 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-app-text-muted backdrop-blur-sm sm:min-w-[160px]"
              >
                Variable
              </th>
              {sources.map((s) => (
                <th
                  key={s.id}
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-app-text"
                >
                  {s.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map((row) => (
              <tr
                key={row.variable}
                className="border-b border-app-border last:border-b-0"
              >
                <th
                  scope="row"
                  className="sticky left-0 z-10 bg-app-surface/95 px-4 py-3.5 text-xs font-medium text-app-accent backdrop-blur-sm sm:text-sm"
                >
                  {row.variable}
                </th>
                {row.values.map((cell, i) => (
                  <td
                    key={`${row.variable}-${sources[i].id}`}
                    className="max-w-[220px] px-4 py-3.5 align-top text-app-text-muted leading-relaxed"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
