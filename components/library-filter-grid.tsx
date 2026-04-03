"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  RECIPE_GENRES,
  type RecipeGenre,
} from "@/lib/recipeCategories";
import { isAuthenticLibraryRecipe } from "@/lib/cookbookSavedRecipe";
import type { SavedRecipeRow } from "@/lib/savedRecipes";
import { useAppTheme } from "./theme-provider";

const FILTERS: ("All" | RecipeGenre)[] = ["All", ...RECIPE_GENRES];

type Props = {
  recipes: SavedRecipeRow[];
};

export function LibraryFilterGrid({ recipes }: Props) {
  const { theme } = useAppTheme();
  const [active, setActive] = useState<"All" | RecipeGenre>("All");

  const filtered = useMemo(() => {
    if (active === "All") return recipes;
    return recipes.filter(
      (r) => (r.category || "").trim() === active,
    );
  }, [recipes, active]);

  const isBbq = theme === "bbq";

  const pillInactive = isBbq
    ? "border-stone-600 bg-stone-900/55 text-app-text-muted shadow-sm shadow-black/20"
    : "border-app-border bg-app-surface text-app-text-muted shadow-sm";

  const pillActive = isBbq
    ? "border-app-accent bg-app-accent/25 text-app-text shadow-[0_0_0_1px_rgba(185,28,28,0.45)]"
    : "border-app-accent bg-app-accent/12 text-app-text shadow-sm";

  return (
    <div>
      <div
        className="mb-8 flex flex-wrap gap-2 sm:gap-2.5"
        role="tablist"
        aria-label="Filter by category"
      >
        {FILTERS.map((label) => {
          const selected = active === label;
          return (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(label)}
              className={`rounded-full border px-3.5 py-2 text-sm font-medium transition-[color,background-color,border-color,box-shadow] duration-200 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-ring ${
                selected ? pillActive : pillInactive
              } ${selected ? "font-semibold" : ""}`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-app-border bg-app-surface/40 py-12 text-center text-sm text-app-text-muted">
          No recipes in this category yet.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {filtered.map((r) => (
            <li key={r.id}>
              <Link
                href={`/library/${r.id}`}
                className={`block h-full rounded-2xl border p-6 transition-[border-color,background-color,box-shadow] duration-200 ease-out hover:border-app-border-strong ${
                  isBbq
                    ? "border-stone-700 bg-stone-900/40 shadow-md shadow-black/25 hover:bg-stone-900/55"
                    : "border-app-border bg-app-surface hover:bg-app-bg-subtle/40"
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-app-accent-muted">
                    {(r.category || "").trim() || "Uncategorised"}
                  </p>
                  {isAuthenticLibraryRecipe(r) ? (
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${
                        isBbq
                          ? "border-amber-700/50 bg-amber-950/50 text-amber-100/90"
                          : "border-app-accent/40 bg-app-accent/10 text-app-accent-muted"
                      }`}
                    >
                      Authentic recipe
                    </span>
                  ) : null}
                </div>
                <h2 className="mt-2 text-lg font-medium text-app-text">
                  {r.title}
                </h2>
                <p className="mt-1 text-sm text-app-text-muted">
                  {r.chef} · {r.source}
                </p>
                <p className="mt-4 text-xs text-app-text-muted">
                  Saved {new Date(r.created_at).toLocaleDateString()}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
