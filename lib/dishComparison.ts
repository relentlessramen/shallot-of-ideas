import {
  RECIPE_KIND_COMPARISON,
  type SavedRecipeInsert,
} from "@/lib/savedRecipes";
import type { RecipeGenre } from "@/lib/recipeCategories";

/** Metric ingredient line shared by approaches and Shallot of Choice */
export type ComparisonIngredient = {
  amount: number;
  unit: "g" | "ml";
  name: string;
};

/** One reputable method in a Felicity Cloake–style dish comparison */
export type DishApproach = {
  methodName: string;
  /** Punchy attribution, e.g. "Marcella Hazan", "Serious Eats" */
  sourceName: string;
  sourceInspiration: string;
  keyDifferences: string;
  /** Canonical public / critical opinion of this method (purists vs home cooks, etc.) */
  criticalReception: string;
  ingredients_json: ComparisonIngredient[];
  instructions_json: string[];
};

/** Synthesized definitive recipe after comparing all approaches */
export type ShallotOfChoice = {
  synthesisExplanation: string;
  ingredients_json: ComparisonIngredient[];
  instructions_json: string[];
};

export type DishComparison = {
  dishName: string;
  /** 1–2 paragraphs contrasting the philosophies of the chosen approaches */
  comparisonSummary: string;
  /** Best-fit shelf genre for the dish (library + filters) */
  category: RecipeGenre;
  /** True when the dish is treated as an iconic / standout comparison (always true for Shallot-of-Choice flow if the model omits it) */
  isTheStar: boolean;
  /** What informed ratings / synthesis (e.g. cited paradigms; optional research note) */
  calculationSource: string;
  approaches: DishApproach[];
  shallotOfChoice: ShallotOfChoice;
};

/**
 * Saves the **Shallot of Choice** synthesis as the library row (main recipe).
 */
export function comparisonToSavedRecipeInsert(
  c: DishComparison,
): SavedRecipeInsert {
  const soc = c.shallotOfChoice;

  const introLines = soc.synthesisExplanation
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const instructionLines: string[] = [
    "── Shallot of Choice ──",
    ...introLines,
    "",
    "── Method ──",
    ...soc.instructions_json.map((step, i) => `${i + 1}. ${step}`),
  ];

  return {
    title: `${c.dishName} · Shallot of Choice`,
    chef: "Shallot of Choice",
    source: `Synthesized from ${c.approaches.length} compared approaches · Shallot Of Ideas`,
    category: c.category,
    ingredients_json: soc.ingredients_json,
    instructions_json: instructionLines,
    recipe_kind: RECIPE_KIND_COMPARISON,
  };
}
