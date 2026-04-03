import type { StarRecipeMock } from "@/lib/mockData";
import { SaveToLibraryButton } from "./save-to-library-button";
import { ScaledIngredientsList } from "./scaled-ingredients-list";

type Props = {
  data: StarRecipeMock;
};

export function StarRecipeResult({ data }: Props) {
  const queryHint = data.query.join(" · ");

  return (
    <article
      className="mt-10 w-full overflow-hidden rounded-2xl border border-app-border bg-app-surface shadow-sm"
      aria-label={`Standout recipe: ${data.title}`}
    >
      <div className="relative bg-gradient-to-br from-app-accent/15 via-app-bg-subtle/90 to-app-surface px-6 pb-10 pt-8 sm:px-10 sm:pb-12 sm:pt-10">
        <div
          className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-app-accent/10 blur-3xl"
          aria-hidden
        />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center rounded-full border border-app-border-strong bg-app-surface/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-app-accent shadow-sm backdrop-blur-sm">
              Standout recipe
            </span>
            <span className="inline-flex items-center rounded-full border border-app-accent/30 bg-app-accent/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-app-accent-muted">
              {data.reputationBadge}
            </span>
          </div>
          <h2 className="mt-6 max-w-3xl text-3xl font-light leading-tight tracking-tight text-app-text sm:text-4xl md:text-[2.75rem]">
            {data.title}
          </h2>
          <p className="mt-4 text-sm text-app-text-muted sm:text-base">
            <span className="font-medium text-app-text">{data.chef}</span>
            <span className="mx-2 text-app-border-strong" aria-hidden>
              ·
            </span>
            <span>{data.source}</span>
          </p>
          <p className="mt-2 text-xs uppercase tracking-wider text-app-text-muted">
            Matched from{" "}
            <span className="font-medium normal-case tracking-normal text-app-accent-muted">
              {queryHint}
            </span>
          </p>
          <div className="mt-6">
            <SaveToLibraryButton
              payload={{
                title: data.title,
                chef: data.chef,
                source: data.source,
                ingredients_json: data.recipe.ingredients,
                instructions_json: data.recipe.steps,
                category: "standout",
              }}
            />
          </div>
        </div>
      </div>

      <div className="border-t border-app-border px-6 py-8 sm:px-10 sm:py-10">
        <div className="mx-auto max-w-3xl">
          <h3 className="text-xs font-medium uppercase tracking-[0.25em] text-app-text-muted">
            Why it&apos;s the star
          </h3>
          <p className="mt-3 text-base leading-relaxed text-app-text sm:text-lg">
            {data.whyItsFamous}
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-3xl rounded-xl border border-app-border bg-app-bg-subtle/25 p-6 sm:p-8">
          <ScaledIngredientsList ingredients={data.recipe.ingredients} />
          <h3 className="mb-4 mt-10 text-xs font-medium uppercase tracking-[0.2em] text-app-text-muted">
            Instructions
          </h3>
          <ol className="list-decimal space-y-4 pl-5 text-sm leading-relaxed text-app-text marker:font-medium marker:text-app-accent-muted sm:text-base">
            {data.recipe.steps.map((step, index) => (
              <li key={index} className="pl-1">
                {step}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </article>
  );
}
