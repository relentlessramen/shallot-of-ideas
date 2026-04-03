import Link from "next/link";
import { LibraryFilterGrid } from "@/components/library-filter-grid";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  recipeNeedsCategoryMigration,
} from "@/lib/recipeCategories";
import type { SavedRecipeRow } from "@/lib/savedRecipes";
import { createSupabaseClient, isSupabaseConfigured } from "@/lib/supabaseClient";

export const metadata = {
  title: "Library · Shallot Of Ideas",
  description: "Saved recipes and comparisons from Shallot Of Ideas.",
};

export default async function LibraryPage() {
  let recipes: SavedRecipeRow[] = [];
  let fetchError: string | null = null;

  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabaseClient();
      const { data, error } = await supabase
        .from("saved_recipes")
        .select(
          "id, title, chef, source, ingredients_json, instructions_json, category, recipe_kind, created_at",
        )
        .order("created_at", { ascending: false });

      if (error) {
        fetchError = error.message;
      } else {
        recipes = (data ?? []) as SavedRecipeRow[];
      }
    } catch (e) {
      fetchError = e instanceof Error ? e.message : "Failed to load library.";
    }
  }

  return (
    <div className="flex min-h-full flex-1 flex-col bg-app-bg text-app-text">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="mb-10 flex flex-col gap-4 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.35em] text-app-accent">
              Shallot Of Ideas
            </p>
            <h1 className="mt-2 text-3xl font-light tracking-tight sm:text-4xl">
              Library
            </h1>
          </div>
          <Link
            href="/"
            className="text-sm font-medium text-app-accent underline-offset-4 hover:underline"
          >
            ← Back to search
          </Link>
        </div>

        {!isSupabaseConfigured() && (
          <p className="rounded-xl border border-dashed border-app-border bg-app-surface/60 p-6 text-sm text-app-text-muted">
            Set{" "}
            <code className="rounded bg-app-bg-subtle px-1 text-xs">
              NEXT_PUBLIC_SUPABASE_URL
            </code>{" "}
            and{" "}
            <code className="rounded bg-app-bg-subtle px-1 text-xs">
              NEXT_PUBLIC_SUPABASE_ANON_KEY
            </code>{" "}
            in <code className="rounded bg-app-bg-subtle px-1 text-xs">.env.local</code>{" "}
            and run <code className="rounded bg-app-bg-subtle px-1 text-xs">supabase-schema.sql</code>{" "}
            in the Supabase SQL editor.
          </p>
        )}

        {isSupabaseConfigured() && fetchError && (
          <p className="rounded-xl border border-app-border bg-app-bg-subtle/40 p-6 text-sm text-app-text">
            {fetchError}
          </p>
        )}

        {isSupabaseConfigured() && !fetchError && recipes.length === 0 && (
          <p className="rounded-xl border border-dashed border-app-border bg-app-surface/50 p-10 text-center text-sm text-app-text-muted">
            No saved recipes yet. Save a comparison or standout recipe from the
            home page.
          </p>
        )}

        {isSupabaseConfigured() &&
          !fetchError &&
          recipes.some((r) => recipeNeedsCategoryMigration(r.category)) && (
            <p className="mb-6 rounded-xl border border-app-border bg-app-bg-subtle/30 px-4 py-3 text-xs text-app-text-muted">
              Some entries still use a legacy or empty category. After setting{" "}
              <code className="rounded bg-app-bg-subtle px-1 text-[10px]">
                MIGRATE_CATEGORIES_SECRET
              </code>{" "}
              in{" "}
              <code className="rounded bg-app-bg-subtle px-1 text-[10px]">
                .env.local
              </code>
              , run a one-off{" "}
              <code className="rounded bg-app-bg-subtle px-1 text-[10px]">
                GET /api/migrate-categories?secret=…
              </code>{" "}
              (or POST with header{" "}
              <code className="rounded bg-app-bg-subtle px-1 text-[10px]">
                x-migrate-secret
              </code>
              ) to auto-label rows. Ensure Supabase allows{" "}
              <code className="rounded bg-app-bg-subtle px-1 text-[10px]">
                UPDATE
              </code>{" "}
              on{" "}
              <code className="rounded bg-app-bg-subtle px-1 text-[10px]">
                saved_recipes
              </code>{" "}
              (see <code className="rounded bg-app-bg-subtle px-1 text-[10px]">supabase-schema.sql</code>).
            </p>
          )}

        {recipes.length > 0 && <LibraryFilterGrid recipes={recipes} />}
      </main>
      <SiteFooter />
    </div>
  );
}
