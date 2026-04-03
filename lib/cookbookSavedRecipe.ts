import type { CookbookStandoutRecipe } from "@/lib/cookbookIndexer";
import {
  RECIPE_KIND_AUTHENTIC,
  type SavedRecipeInsert,
  type SavedRecipeRow,
} from "@/lib/savedRecipes";

export function authenticStandoutToSavedInsert(
  bookTitle: string,
  author: string,
  recipe: CookbookStandoutRecipe,
): SavedRecipeInsert {
  return {
    title: recipe.recipeName,
    chef: author,
    source: `Authentic recipe · ${bookTitle} · Shallot Of Ideas`,
    category: recipe.category,
    ingredients_json: recipe.ingredients_json,
    instructions_json: recipe.instructions_json,
    recipe_kind: RECIPE_KIND_AUTHENTIC,
  };
}

export function isAuthenticLibraryRecipe(
  row: Pick<SavedRecipeRow, "recipe_kind" | "source">,
): boolean {
  if (row.recipe_kind === RECIPE_KIND_AUTHENTIC) return true;
  return (row.source || "").startsWith("Authentic recipe ·");
}

/** Parses book title from `Authentic recipe · {title} · Shallot Of Ideas` */
export function parseAuthenticBookTitleFromSource(source: string): string | null {
  const m = /^Authentic recipe · (.+?) · Shallot Of Ideas$/.exec(source.trim());
  return m ? m[1]!.trim() : null;
}
