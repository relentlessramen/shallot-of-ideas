import Link from "next/link";
import { notFound } from "next/navigation";
import { RecipeComments } from "@/components/recipe-comments";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ScaledIngredientsList } from "@/components/scaled-ingredients-list";
import type { RecipeIngredient } from "@/lib/mockData";
import {
  isAuthenticLibraryRecipe,
  parseAuthenticBookTitleFromSource,
} from "@/lib/cookbookSavedRecipe";
import {
  parseIngredients,
  parseStringArray,
  type SavedRecipeRow,
} from "@/lib/savedRecipes";
import { createSupabaseClient, isSupabaseConfigured } from "@/lib/supabaseClient";

type PageProps = {
  params: Promise<{ id: string }>;
};

function toScaledIngredients(value: unknown): RecipeIngredient[] {
  return parseIngredients(value).map((i) => ({
    amount: i.amount,
    unit: i.unit === "ml" ? "ml" : "g",
    name: i.name,
  }));
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  if (!isSupabaseConfigured()) {
    return { title: "Library · Shallot Of Ideas" };
  }
  const supabase = createSupabaseClient();
  const { data } = await supabase
    .from("saved_recipes")
    .select("title")
    .eq("id", id)
    .maybeSingle();
  const row = data as { title: string } | null;
  return {
    title: row?.title
      ? `${row.title} · Shallot Of Ideas`
      : "Saved recipe · Shallot Of Ideas",
  };
}

export default async function LibraryRecipePage({ params }: PageProps) {
  const { id } = await params;

  if (!isSupabaseConfigured()) {
    return (
      <div className="flex min-h-full flex-1 flex-col bg-app-bg text-app-text">
        <SiteHeader />
        <main className="mx-auto max-w-3xl flex-1 px-4 py-12">
          <p className="text-sm text-app-text-muted">
            Supabase is not configured. Add env keys to view this recipe.
          </p>
          <Link
            href="/library"
            className="mt-4 inline-block text-sm font-medium text-app-accent underline-offset-4 hover:underline"
          >
            ← Library
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("saved_recipes")
    .select(
      "id, title, chef, source, ingredients_json, instructions_json, category, recipe_kind, created_at",
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    notFound();
  }

  const recipe = data as SavedRecipeRow;
  const ingredients = toScaledIngredients(recipe.ingredients_json);
  const steps = parseStringArray(recipe.instructions_json);
  const isAuthentic = isAuthenticLibraryRecipe(recipe);
  const authenticBook = parseAuthenticBookTitleFromSource(recipe.source);

  return (
    <div className="flex min-h-full flex-1 flex-col bg-app-bg text-app-text">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-10 sm:px-6 sm:py-14">
        <Link
          href="/library"
          className="mb-8 text-sm font-medium text-app-accent underline-offset-4 hover:underline"
        >
          ← Back to Library
        </Link>

        <article className="rounded-2xl border border-app-border bg-app-surface p-6 sm:p-10">
          {isAuthentic ? (
            <p className="text-sm font-medium leading-relaxed text-app-text">
              Authentic recipe from{" "}
              {authenticBook ? (
                <span className="text-app-text">{authenticBook}</span>
              ) : (
                <span className="text-app-text-muted">your Library</span>
              )}
              {recipe.chef ? (
                <>
                  {" "}
                  ·{" "}
                  <span className="text-app-text-muted">{recipe.chef}</span>
                </>
              ) : null}
              .
            </p>
          ) : null}
          <p
            className={`text-[10px] font-semibold uppercase tracking-wider text-app-accent-muted ${isAuthentic ? "mt-4" : ""}`}
          >
            {recipe.category || "Saved"}
          </p>
          <h1 className="mt-2 text-3xl font-light tracking-tight text-app-text">
            {recipe.title}
          </h1>
          <p className="mt-3 text-sm text-app-text-muted">
            <span className="font-medium text-app-text">{recipe.chef}</span>
            <span className="mx-2 text-app-border-strong">·</span>
            {recipe.source}
          </p>
          <p className="mt-2 text-xs text-app-text-muted">
            Saved {new Date(recipe.created_at).toLocaleString()}
          </p>

          <div className="mt-10 rounded-xl border border-app-border bg-app-bg-subtle/25 p-6 sm:p-8">
            <ScaledIngredientsList ingredients={ingredients} />
            <h2 className="mb-4 mt-10 text-xs font-medium uppercase tracking-[0.2em] text-app-text-muted">
              Instructions
            </h2>
            {steps.length > 0 ? (
              <ol className="list-decimal space-y-3 pl-5 text-sm leading-relaxed text-app-text marker:text-app-accent-muted sm:text-base">
                {steps.map((step, index) => (
                  <li key={index} className="pl-1">
                    {step}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-app-text-muted">
                No instructions stored for this recipe.
              </p>
            )}
          </div>
        </article>

        <RecipeComments recipeId={recipe.id} />
      </main>
      <SiteFooter />
    </div>
  );
}
