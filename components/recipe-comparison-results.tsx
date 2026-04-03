import type { DeepResearchComparison } from "@/lib/mockData";
import { ComparisonMatrix } from "./comparison-matrix";
import { SaveToLibraryButton } from "./save-to-library-button";
import { ScaledIngredientsList } from "./scaled-ingredients-list";
import { SourceCredits } from "./source-credits";

type Props = {
  data: DeepResearchComparison;
};

export function RecipeComparisonResults({ data }: Props) {
  return (
    <section
      className="mt-10 w-full space-y-12 rounded-2xl border border-app-border bg-app-surface p-6 sm:p-10"
      aria-label={`Deep research: ${data.topic}`}
    >
      <header className="border-b border-app-border pb-8 text-center">
        <p className="text-xs font-medium uppercase tracking-[0.35em] text-app-accent">
          Deep research
        </p>
        <h2 className="mt-2 text-2xl font-light tracking-tight text-app-text sm:text-3xl">
          {data.topic}
        </h2>
        <div className="mt-6 flex justify-center">
          <SaveToLibraryButton
            payload={{
              title: data.synthesizedRecipe.title,
              chef: "Synthesized comparison",
              source: `Deep research · ${data.topic}`,
              ingredients_json: data.synthesizedRecipe.ingredients,
              instructions_json: data.synthesizedRecipe.steps,
              category: "comparison",
            }}
          />
        </div>
      </header>

      <ComparisonMatrix sources={data.sources} matrix={data.matrix} />

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
        <div className="rounded-xl border border-app-border bg-app-bg-subtle/30 p-6">
          <h3 className="mb-6 text-xs font-medium uppercase tracking-[0.25em] text-app-text-muted">
            {data.synthesizedRecipe.title}
          </h3>
          <ScaledIngredientsList ingredients={data.synthesizedRecipe.ingredients} />
          <ol className="mt-8 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-app-text marker:text-app-accent-muted">
            {data.synthesizedRecipe.steps.map((step, index) => (
              <li key={index} className="pl-1">
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-col gap-8">
          <SourceCredits sources={data.sources} />
          <blockquote className="rounded-xl border border-dashed border-app-border-strong bg-app-bg-subtle/20 p-6">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-app-text-muted">
              Summary
            </p>
            <p className="mt-3 text-sm leading-relaxed text-app-text sm:text-base">
              {data.summary}
            </p>
          </blockquote>
        </div>
      </div>
    </section>
  );
}
