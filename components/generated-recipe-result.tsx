"use client";

import { useMemo, useState } from "react";
import type { RecipeIngredient } from "@/lib/mockData";
import type { DishApproach, DishComparison } from "@/lib/dishComparison";
import { comparisonToSavedRecipeInsert } from "@/lib/dishComparison";
import { SaveToLibraryButton } from "./save-to-library-button";
import { ScaledIngredientsList } from "./scaled-ingredients-list";

type Props = {
  comparison: DishComparison;
};

const CHOICE_TAB_ID = "approach-tab-choice";
const CHOICE_PANEL_ID = "approach-panel-choice";

/** Matches Shallot of Choice tab / finale panel (ring + soft accent gradient) */
const saveShallotChoiceButtonClass =
  "rounded-full border-2 border-app-ring/45 bg-gradient-to-r from-app-accent/25 to-app-ring/15 px-4 py-2.5 text-sm font-semibold text-app-text shadow-sm transition-[border-color,box-shadow,background-color] hover:border-app-ring hover:from-app-accent/35 hover:to-app-ring/20 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-ring disabled:cursor-not-allowed disabled:opacity-55";

function toRecipeIngredients(
  value: DishApproach["ingredients_json"],
): RecipeIngredient[] {
  return value.map((i) => ({
    amount: i.amount,
    unit: i.unit === "ml" ? "ml" : "g",
    name: i.name,
  }));
}

export function GeneratedRecipeResult({ comparison }: Props) {
  const choiceIndex = comparison.approaches.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const savePayload = useMemo(
    () => comparisonToSavedRecipeInsert(comparison),
    [comparison],
  );

  const isChoice = activeIndex === choiceIndex;
  const active = !isChoice ? comparison.approaches[activeIndex] : null;
  if (!isChoice && !active) return null;

  const ingredients = active
    ? toRecipeIngredients(active.ingredients_json)
    : toRecipeIngredients(comparison.shallotOfChoice.ingredients_json);

  return (
    <section
      className="bbq-recipe-surface mt-10 w-full overflow-hidden rounded-2xl border border-app-border bg-white shadow-md"
      aria-label={`Method comparison: ${comparison.dishName}`}
    >
      <div className="bbq-recipe-surface relative border-b border-app-border bg-white px-6 py-8 sm:px-10 sm:py-10">
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-stone-200/25 blur-3xl"
          aria-hidden
        />
        <div className="relative">
          <span className="bbq-recipe-surface bbq-recipe-surface--muted inline-flex items-center rounded-full border border-app-border-strong bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-app-accent shadow-sm">
            Method comparison
          </span>
          <h2 className="mt-5 max-w-3xl text-2xl font-light leading-tight tracking-tight text-app-text sm:text-3xl md:text-4xl">
            {comparison.dishName}
          </h2>
          <blockquote className="mt-6 max-w-3xl border-l-2 border-app-accent-muted pl-5 text-sm leading-relaxed text-app-text sm:text-base">
            {comparison.comparisonSummary.split(/\n\n+/).map((para, i) => (
              <p key={i} className={i > 0 ? "mt-4" : undefined}>
                {para.trim()}
              </p>
            ))}
          </blockquote>
          <p className="mt-5 max-w-2xl text-xs text-app-text-muted sm:text-sm">
            Explore each approach, then open{" "}
            <span className="font-medium text-app-text">Shallot of Choice ✨</span>{" "}
            for the synthesized verdict.
          </p>
          <div className="mt-6">
            <SaveToLibraryButton
              payload={savePayload}
              labelIdle={"Save 'Shallot of Choice' to Library ✨"}
              labelSaved={"'Shallot of Choice' saved to Library ✨"}
              buttonClassName={saveShallotChoiceButtonClass}
            />
          </div>
        </div>
      </div>

      <div className="bbq-recipe-surface bg-white px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
        <div
          className="mb-6 hidden gap-2 overflow-x-auto pb-1 md:flex md:flex-wrap md:items-center"
          role="tablist"
          aria-label="Comparison approaches and verdict"
        >
          {comparison.approaches.map((a, i) => {
            const selected = i === activeIndex;
            return (
              <button
                key={a.methodName + String(i)}
                type="button"
                role="tab"
                aria-selected={selected}
                id={`approach-tab-${i}`}
                aria-controls={`approach-panel-${i}`}
                onClick={() => setActiveIndex(i)}
                className={`shrink-0 rounded-full border px-4 py-2 text-left text-sm font-medium shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-ring ${
                  selected
                    ? "border-app-accent bg-app-accent text-app-accent-contrast shadow-md"
                    : "bbq-recipe-surface bbq-hover-warm border-app-border bg-white text-app-text hover:border-app-border-strong"
                }`}
              >
                {a.methodName}
              </button>
            );
          })}
          <button
            type="button"
            role="tab"
            aria-selected={isChoice}
            id={CHOICE_TAB_ID}
            aria-controls={CHOICE_PANEL_ID}
            onClick={() => setActiveIndex(choiceIndex)}
            className={`shrink-0 rounded-full border-2 px-4 py-2 text-left text-sm font-semibold shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-ring ${
              isChoice
                ? "border-app-ring bg-gradient-to-r from-app-accent to-app-ring/80 text-app-accent-contrast shadow-md"
                : "bbq-recipe-surface bbq-hover-warm border-app-ring/40 bg-white text-app-text shadow-sm hover:border-app-ring"
            }`}
          >
            Shallot of Choice ✨
          </button>
        </div>

        <div className="space-y-3 md:hidden">
          {comparison.approaches.map((a, i) => {
            const open = i === activeIndex;
            return (
              <button
                key={a.methodName + String(i)}
                type="button"
                onClick={() => setActiveIndex(i)}
                className={`w-full rounded-xl border px-4 py-3 text-left shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-ring ${
                  open
                    ? "bbq-recipe-surface border-app-accent bg-white shadow-md"
                    : "bbq-recipe-surface bbq-hover-warm border-app-border bg-white hover:border-app-border-strong"
                }`}
              >
                <span className="font-medium text-app-text">{a.methodName}</span>
                <span className="mt-1 block text-xs font-semibold text-app-text">
                  Source: {a.sourceName}
                </span>
                <span className="mt-1 block text-xs text-app-text-muted line-clamp-2">
                  {a.keyDifferences}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setActiveIndex(choiceIndex)}
            className={`w-full rounded-xl border-2 px-4 py-3 text-left shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-ring ${
              isChoice
                ? "border-app-ring bg-gradient-to-r from-app-accent/25 to-app-ring/20 shadow-md"
                : "bbq-recipe-surface bbq-hover-warm border-app-ring/35 bg-white hover:border-app-ring/50"
            }`}
          >
            <span className="font-semibold text-app-text">
              Shallot of Choice ✨
            </span>
            <span className="mt-1 block text-xs text-app-text-muted">
              Synthesized definitive recipe
            </span>
          </button>
        </div>

        {isChoice ? (
          <div
            role="tabpanel"
            id={CHOICE_PANEL_ID}
            aria-labelledby={CHOICE_TAB_ID}
            className="bbq-recipe-surface bbq-recipe-finale mx-auto max-w-3xl rounded-2xl border-2 border-app-ring/45 bg-white bg-gradient-to-b from-white via-white to-stone-50/50 p-6 shadow-lg ring-1 ring-stone-200/60 sm:p-10"
          >
            <div className="border-b border-app-border-strong/40 pb-6 text-center">
              <p className="text-2xl" aria-hidden>
                ✨
              </p>
              <h3 className="mt-2 bg-gradient-to-r from-app-text via-app-accent-muted to-app-text bg-clip-text text-2xl font-light tracking-tight text-transparent sm:text-3xl">
                Shallot of Choice
              </h3>
              <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.35em] text-app-ring">
                The verdict
              </p>
            </div>

            <div className="mt-8 space-y-4">
              {comparison.shallotOfChoice.synthesisExplanation
                .split(/\n\n+/)
                .map((para, i) => (
                  <p
                    key={i}
                    className="text-sm leading-relaxed text-app-text sm:text-base"
                  >
                    {para.trim()}
                  </p>
                ))}
            </div>

            <div className="bbq-recipe-surface--muted mt-10 rounded-xl border border-app-border bg-stone-50/90 p-5 shadow-sm sm:p-6">
              <ScaledIngredientsList ingredients={ingredients} />
            </div>

            <h4 className="mb-4 mt-10 text-xs font-medium uppercase tracking-[0.2em] text-app-text-muted">
              Instructions
            </h4>
            <ol className="list-decimal space-y-4 pl-5 text-sm leading-relaxed text-app-text marker:font-semibold marker:text-app-ring sm:text-base">
              {comparison.shallotOfChoice.instructions_json.map((step, index) => (
                <li key={index} className="pl-1">
                  {step}
                </li>
              ))}
            </ol>
          </div>
        ) : (
          active && (
            <div
              role="tabpanel"
              id={`approach-panel-${activeIndex}`}
              aria-labelledby={`approach-tab-${activeIndex}`}
              className="bbq-recipe-surface mx-auto max-w-3xl rounded-xl border border-app-border bg-white p-5 shadow-md sm:p-8"
            >
              <p className="text-sm text-app-text">
                <span className="font-semibold">Source:</span>{" "}
                {active.sourceName}
              </p>

              <h3 className="mt-3 text-lg font-medium text-app-text md:hidden">
                {active.methodName}
              </h3>
              <h3 className="mt-3 hidden text-xl font-light tracking-tight text-app-text md:block">
                {active.methodName}
              </h3>

              <div className="mt-4 space-y-4 border-b border-app-border pb-6">
                <div>
                  <h4 className="text-xs font-medium uppercase tracking-[0.2em] text-app-text-muted">
                    Source &amp; inspiration
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-app-text sm:text-base">
                    {active.sourceInspiration}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-medium uppercase tracking-[0.2em] text-app-text-muted">
                    Key differences
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-app-text sm:text-base">
                    {active.keyDifferences}
                  </p>
                </div>
              </div>

              <div className="mt-8">
                <ScaledIngredientsList ingredients={ingredients} />
              </div>

              <h4 className="mb-4 mt-10 text-xs font-medium uppercase tracking-[0.2em] text-app-text-muted">
                Instructions
              </h4>
              <ol className="list-decimal space-y-4 pl-5 text-sm leading-relaxed text-app-text marker:font-medium marker:text-app-accent-muted sm:text-base">
                {active.instructions_json.map((step, index) => (
                  <li key={index} className="pl-1">
                    {step}
                  </li>
                ))}
              </ol>

              <div className="mt-10 border-t border-app-border pt-8">
                <h4 className="text-xs font-medium uppercase tracking-[0.2em] text-app-text-muted">
                  Critical reception
                </h4>
                <p className="mt-3 text-sm leading-relaxed text-app-text sm:text-base">
                  {active.criticalReception}
                </p>
              </div>
            </div>
          )
        )}
      </div>
    </section>
  );
}
