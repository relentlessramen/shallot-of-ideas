"use client";

import { SaveToLibraryButton } from "@/components/save-to-library-button";
import { ScaledIngredientsList } from "@/components/scaled-ingredients-list";
import { useAppTheme } from "@/components/theme-provider";
import { authenticStandoutToSavedInsert } from "@/lib/cookbookSavedRecipe";
import type { CookbookStandoutRecipe } from "@/lib/cookbookIndexer";
import type { RecipeIngredient } from "@/lib/mockData";

type Props = {
  bookTitle: string;
  author: string;
  recipe: CookbookStandoutRecipe;
  onBack: () => void;
};

function toScaledIngredients(recipe: CookbookStandoutRecipe): RecipeIngredient[] {
  return recipe.ingredients_json.map((i) => ({
    amount: i.amount,
    unit: i.unit,
    name: i.name,
  }));
}

export function AuthenticCookbookRecipeView({
  bookTitle,
  author,
  recipe,
  onBack,
}: Props) {
  const { theme } = useAppTheme();
  const isBbq = theme === "bbq";
  const ingredients = toScaledIngredients(recipe);

  const shell = isBbq
    ? "bbq-recipe-surface overflow-hidden rounded-2xl border border-stone-700 bg-gradient-to-b from-stone-900/80 via-stone-950/90 to-stone-950 shadow-xl shadow-black/40"
    : "overflow-hidden rounded-2xl border border-app-border bg-app-surface shadow-lg";

  const hero = isBbq
    ? "relative overflow-hidden border-b border-stone-700 bg-gradient-to-br from-amber-950/50 via-stone-900 to-stone-950 px-6 pb-10 pt-8 sm:px-12 sm:pb-12 sm:pt-10"
    : "relative overflow-hidden border-b border-app-border bg-gradient-to-br from-app-accent/12 via-app-bg-subtle/80 to-app-surface px-6 pb-10 pt-8 sm:px-12 sm:pb-12 sm:pt-10";

  const kicker = isBbq
    ? "inline-flex items-center rounded-full border border-amber-700/50 bg-amber-950/40 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-100/90"
    : "inline-flex items-center rounded-full border border-app-border-strong bg-app-surface/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-app-accent";

  const titleClass = isBbq
    ? "mt-6 font-hero-serif text-3xl font-semibold leading-tight tracking-tight text-stone-50 sm:text-4xl"
    : "mt-6 font-light text-3xl leading-tight tracking-tight text-app-text sm:text-4xl md:text-[2.5rem]";

  const bodyPanel = isBbq
    ? "border-t border-stone-800 bg-stone-950/60 px-6 py-10 sm:px-12 sm:py-12"
    : "border-t border-app-border bg-app-bg-subtle/20 px-6 py-10 sm:px-12 sm:py-12";

  return (
    <section className={`mt-10 w-full ${shell}`} aria-label={`Recipe: ${recipe.recipeName}`}>
      <div className={hero}>
        <div
          className={`pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full blur-3xl ${
            isBbq ? "bg-amber-700/25" : "bg-app-accent/10"
          }`}
          aria-hidden
        />
        <div className="relative">
          <button
            type="button"
            onClick={onBack}
            className={`text-sm font-medium underline-offset-4 transition-colors hover:underline ${
              isBbq ? "text-amber-200/90" : "text-app-accent"
            }`}
          >
            ← Back to index
          </button>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className={kicker}>Authentic source recipe</span>
            {recipe.isTheStar ? (
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-wider ${
                  isBbq
                    ? "border-amber-500/40 bg-amber-500/15 text-amber-100"
                    : "border-app-accent/35 bg-app-accent/10 text-app-accent-muted"
                }`}
              >
                Crowd favorite
              </span>
            ) : null}
          </div>

          <p
            className={`mt-5 max-w-3xl text-sm leading-relaxed sm:text-base ${
              isBbq ? "text-amber-100/85" : "text-app-text"
            }`}
          >
            <span className="font-semibold tracking-wide">
              Authentic recipe from {bookTitle}.
            </span>
            <span className={isBbq ? "text-stone-300" : "text-app-text-muted"}>
              {" "}
              From the repertoire of{" "}
              <span className={isBbq ? "text-stone-100" : "font-medium text-app-text"}>
                {author}
              </span>
              .
            </span>
          </p>

          <h2 className={titleClass}>{recipe.recipeName}</h2>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                isBbq
                  ? "border-stone-600 bg-stone-900/60 text-stone-200"
                  : "border-app-border-strong/50 bg-app-bg-subtle/40 text-app-accent"
              }`}
            >
              {recipe.category}
            </span>
          </div>

          <p
            className={`mt-6 max-w-2xl text-sm leading-relaxed sm:text-[0.9375rem] ${
              isBbq ? "text-stone-300" : "text-app-text-muted"
            }`}
          >
            {recipe.significance}
          </p>

          <div className="mt-8">
            <SaveToLibraryButton
              payload={authenticStandoutToSavedInsert(bookTitle, author, recipe)}
              buttonClassName={
                isBbq
                  ? "rounded-full border border-amber-700/60 bg-amber-950/50 px-5 py-2.5 text-sm font-medium text-amber-50 transition-colors hover:border-amber-600 hover:bg-amber-900/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500/60 disabled:cursor-not-allowed disabled:opacity-50"
                  : undefined
              }
            />
          </div>
        </div>
      </div>

      <div className={bodyPanel}>
        <div className="mx-auto max-w-3xl">
          <h3
            className={`text-xs font-medium uppercase tracking-[0.25em] ${
              isBbq ? "text-stone-400" : "text-app-text-muted"
            }`}
          >
            Ingredients
          </h3>
          <div
            className={`mt-4 rounded-xl border p-6 sm:p-8 ${
              isBbq
                ? "border-stone-700 bg-stone-900/40"
                : "border-app-border bg-white/60"
            }`}
          >
            <ScaledIngredientsList ingredients={ingredients} />
          </div>

          <h3
            className={`mb-4 mt-12 text-xs font-medium uppercase tracking-[0.25em] ${
              isBbq ? "text-stone-400" : "text-app-text-muted"
            }`}
          >
            Method
          </h3>
          <ol
            className={`list-decimal space-y-4 pl-5 text-sm leading-relaxed marker:font-medium sm:text-base ${
              isBbq
                ? "text-stone-200 marker:text-amber-400/90"
                : "text-app-text marker:text-app-accent-muted"
            }`}
          >
            {recipe.instructions_json.map((step, i) => (
              <li key={i} className="pl-1">
                {step}
              </li>
            ))}
          </ol>

          <div
            className={`mt-12 border-t pt-8 ${
              isBbq ? "border-stone-800" : "border-app-border"
            }`}
          >
            <p
              className={`text-xs font-semibold uppercase tracking-wider ${
                isBbq ? "text-stone-500" : "text-app-text-muted"
              }`}
            >
              Reception &amp; context
            </p>
            <p
              className={`mt-3 text-sm leading-relaxed sm:text-[0.9375rem] ${
                isBbq ? "text-stone-400" : "text-app-text-muted"
              }`}
            >
              {recipe.reviewSummary}
            </p>
            <p
              className={`mt-2 text-xs italic ${
                isBbq ? "text-stone-500" : "text-app-text-muted"
              }`}
            >
              <span className="font-semibold not-italic">Rating context: </span>
              {recipe.calculationSource}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
