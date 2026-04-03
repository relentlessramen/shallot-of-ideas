"use client";

import { useCallback, useState } from "react";
import { indexCookbook } from "@/actions/cookbook-actions";
import type { CookbookIndex, CookbookStandoutRecipe } from "@/lib/cookbookIndexer";
import { AuthenticCookbookRecipeView } from "@/components/authentic-cookbook-recipe-view";
import { useAppTheme } from "@/components/theme-provider";

type Props = {
  disabled?: boolean;
};

type Phase = "idle" | "loading" | "ready" | "error";

function formatRating(value: number): string {
  return value.toFixed(1);
}

export function CookbookIndexer({ disabled }: Props) {
  const { theme } = useAppTheme();
  const [phase, setPhase] = useState<Phase>("idle");
  const [index, setIndex] = useState<CookbookIndex | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedRecipe, setSelectedRecipe] =
    useState<CookbookStandoutRecipe | null>(null);

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const form = e.currentTarget;
      const q = String(new FormData(form).get("chefBookQuery") ?? "").trim();
      if (!q) return;

      setPhase("loading");
      setError(null);
      setIndex(null);
      setSelectedRecipe(null);

      const tone = theme === "bbq" ? "patois" : "standard";
      const result = await indexCookbook(q, tone);

      if (result.ok) {
        setIndex(result.index);
        setPhase("ready");
      } else {
        setError(result.error);
        setPhase("error");
      }
    },
    [theme],
  );

  const busy = disabled || phase === "loading";

  return (
    <div className="mx-auto w-full max-w-3xl">
      <form onSubmit={(e) => void handleSubmit(e)}>
        <label
          htmlFor="chef-book-index-search"
          className="sr-only"
        >
          Search for a chef or cookbook
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
          <input
            id="chef-book-index-search"
            type="search"
            name="chefBookQuery"
            placeholder="Search for a Chef or Cookbook..."
            autoComplete="off"
            disabled={busy}
            enterKeyHint="search"
            className="bbq-recipe-surface min-w-0 flex-1 rounded-2xl border border-app-border bg-white py-4 pl-5 pr-4 text-base text-app-text shadow-sm placeholder:text-app-placeholder transition-[border-color,box-shadow] focus:border-app-accent-muted focus:outline-none focus:ring-2 focus:ring-app-ring/25 disabled:cursor-not-allowed disabled:opacity-60 sm:text-lg"
          />
          <button
            type="submit"
            disabled={busy}
            className="shrink-0 rounded-2xl border border-app-border bg-app-accent px-6 py-4 text-sm font-medium text-app-accent-contrast shadow-sm transition-colors hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-ring disabled:cursor-not-allowed disabled:opacity-50 sm:px-8"
          >
            {phase === "loading" ? "Building index…" : "Build consensus"}
          </button>
        </div>
      </form>

      {phase === "loading" && (
        <p
          className="mt-6 text-center text-sm text-app-text-muted sm:text-left"
          aria-live="polite"
        >
          Searching the web (Tavily), resolving Google Books metadata, and
          building a research-backed index…
        </p>
      )}

      {phase === "error" && error && (
        <div
          className="bbq-recipe-surface mt-6 rounded-xl border border-app-border-strong bg-white px-4 py-3 text-sm text-app-text shadow-sm"
          role="alert"
        >
          {error}
        </div>
      )}

      {phase === "ready" && index && (
        <article
          className="bbq-recipe-surface mt-10 overflow-hidden rounded-2xl border border-app-border bg-white shadow-md"
          aria-label={`Chef and book index: ${index.bookTitle}`}
        >
          <div className="flex flex-col gap-8 border-b border-app-border bg-gradient-to-br from-stone-50/90 via-white to-white p-8 sm:flex-row sm:items-start sm:gap-10">
            <div className="mx-auto shrink-0 sm:mx-0">
              {index.coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- Google Books CDN
                <img
                  src={index.coverUrl}
                  alt=""
                  width={140}
                  height={210}
                  className="h-52 w-36 rounded-lg border border-app-border-strong object-cover shadow-md sm:h-56 sm:w-40"
                  loading="lazy"
                />
              ) : (
                <div
                  className="flex h-52 w-36 items-center justify-center rounded-lg border border-dashed border-app-border-strong bg-stone-50 text-center text-xs text-app-text-muted sm:h-56 sm:w-40"
                  aria-hidden
                >
                  No cover image
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1 text-center sm:text-left">
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-app-accent-muted">
                Google Books match
              </p>
              <h2 className="mt-2 font-hero-serif text-2xl font-semibold leading-tight tracking-tight text-app-text sm:text-3xl">
                {index.bookTitle}
              </h2>
              <p className="mt-3 text-sm text-app-text-muted sm:text-base">
                <span className="font-medium text-app-text">{index.author}</span>
              </p>
              <p className="mt-4 text-xs leading-relaxed text-app-text-muted sm:text-sm">
                Live Tavily search grounds summaries and ratings; each card also
                includes the authentic recipe text (ingredients and method) from
                the book or chef&apos;s repertoire—open a dish for the full
                editorial view. Exactly one &ldquo;Crowd Favorite&rdquo; star per
                index (among 3–5 recipes).
              </p>
            </div>
          </div>

          {selectedRecipe && index ? (
            <AuthenticCookbookRecipeView
              bookTitle={index.bookTitle}
              author={index.author}
              recipe={selectedRecipe}
              onBack={() => setSelectedRecipe(null)}
            />
          ) : null}

          {!selectedRecipe ? (
          <div className="bg-app-bg px-6 py-10 sm:px-10 sm:py-12">
            <h3 className="text-center font-hero-serif text-lg font-semibold tracking-tight text-app-text sm:text-left sm:text-xl">
              Standout recipes
            </h3>
            <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-app-text-muted sm:mx-0 sm:text-left">
              Three to five standout dishes the internet and critics treat as
              essential for this chef or book. Tap a card to open the full
              authentic recipe.
            </p>

            <ul className="mt-10 space-y-8">
              {[...index.standoutRecipes]
                .sort((a, b) =>
                  a.isTheStar === b.isTheStar ? 0 : a.isTheStar ? -1 : 1,
                )
                .map((recipe, i) => (
                <li key={`${recipe.recipeName}-${i}`}>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedRecipe(recipe)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedRecipe(recipe);
                      }
                    }}
                    className={`bbq-recipe-surface cursor-pointer rounded-2xl border bg-white p-6 text-left shadow-md transition-shadow hover:shadow-lg sm:p-8 ${
                      recipe.isTheStar
                        ? "border-app-accent border-2 ring-2 ring-app-accent/35 ring-offset-2 ring-offset-app-bg"
                        : "border-app-border"
                    }`}
                  >
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between lg:gap-8">
                      <div className="min-w-0 flex-1">
                        {recipe.isTheStar && (
                          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-app-accent/50 bg-gradient-to-r from-app-accent/20 to-app-ring/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-app-text shadow-sm">
                            <span aria-hidden>🏆</span>
                            Crowd favorite
                          </div>
                        )}
                        <div className="flex flex-wrap items-center gap-3 gap-y-2">
                          <span className="text-[10px] font-semibold uppercase tracking-widest text-app-accent-muted">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <h4 className="text-xl font-semibold leading-snug tracking-tight text-app-text sm:text-2xl">
                            {recipe.recipeName}
                          </h4>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-app-border-strong/50 bg-app-bg-subtle/40 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-app-accent">
                            {recipe.category}
                          </span>
                          {recipe.viralStatus ? (
                            <span className="rounded-full border border-amber-600/40 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-app-text">
                              {recipe.viralStatus}
                            </span>
                          ) : null}
                          <span
                            className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50/90 px-3 py-1 text-sm font-semibold text-stone-800"
                            aria-label={`Mean rating ${formatRating(recipe.meanRating)} out of 5`}
                          >
                            <span aria-hidden>⭐</span>
                            <span>{formatRating(recipe.meanRating)}</span>
                            <span className="font-normal text-stone-600">
                              / 5
                            </span>
                          </span>
                        </div>

                        <p className="mt-2 text-xs italic leading-snug text-app-text-muted">
                          <span className="font-semibold not-italic text-app-text-muted">
                            Calculation source:{" "}
                          </span>
                          {recipe.calculationSource}
                        </p>

                        <p className="mt-5 text-sm font-medium leading-relaxed text-app-text sm:text-base">
                          {recipe.significance}
                        </p>

                        <div className="mt-5 border-l-2 border-app-accent-muted/40 pl-4">
                          <p className="text-sm leading-relaxed text-app-text-muted sm:text-[0.9375rem]">
                            {recipe.reviewSummary}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 self-start rounded-full border-2 border-app-ring/40 bg-gradient-to-r from-app-accent/20 to-app-ring/10 px-5 py-2.5 text-sm font-semibold text-app-text shadow-sm lg:self-center">
                        View full recipe →
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          ) : null}
        </article>
      )}
    </div>
  );
}
