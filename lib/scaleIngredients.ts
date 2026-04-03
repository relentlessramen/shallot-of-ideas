import type { RecipeIngredient } from "./mockData";

export type RecipeScaleFactor = 0.5 | 1 | 2;

/**
 * Scales a metric amount (grams or millilitres) and rounds to a whole number
 * suitable for display—no decimal places.
 */
export function scaleMetricAmount(
  amount: number,
  factor: RecipeScaleFactor,
): number {
  if (!Number.isFinite(amount)) return amount;
  return Math.round(amount * factor);
}

export function scaleRecipeIngredients(
  ingredients: RecipeIngredient[],
  factor: RecipeScaleFactor,
): RecipeIngredient[] {
  return ingredients.map((ing) => ({
    ...ing,
    amount: scaleMetricAmount(ing.amount, factor),
  }));
}
