import type { ComparisonIngredient } from "@/lib/dishComparison";

/**
 * OpenAI / JSON Schema fragment for metric ingredient lines (g | ml only).
 * Used by cookbook index; amount must be > 0, unit must be exactly "g" or "ml".
 */
export const METRIC_INGREDIENT_ITEM_SCHEMA = {
  type: "object",
  properties: {
    amount: {
      type: "number",
      exclusiveMinimum: 0,
      description:
        "Strictly a JSON number greater than 0. Never 0, negative, null, or a string. Never encode fractions as text—use decimals (e.g. 0.25 not \"1/4\").",
    },
    unit: {
      type: "string",
      enum: ["g", "ml"],
      description:
        'Exactly "g" (grams) or "ml" (millilitres) — lowercase only. Forbidden: cloves, pinch, cup, tbsp, whole, piece, etc.',
    },
    name: {
      type: "string",
      description:
        "Ingredient name only (e.g. garlic, fine sea salt). Counts and prep live in amount/unit, not the name.",
    },
  },
  required: ["amount", "unit", "name"],
  additionalProperties: false,
} as const;

function isValidUnit(u: unknown): u is "g" | "ml" {
  return u === "g" || u === "ml";
}

export function validateMetricIngredientsAndSteps(
  ingredientsRaw: unknown,
  stepsRaw: unknown,
):
  | {
      ingredients_json: ComparisonIngredient[];
      instructions_json: string[];
    }
  | null {
  if (!Array.isArray(ingredientsRaw) || ingredientsRaw.length === 0) {
    return null;
  }
  const ingredients: ComparisonIngredient[] = [];
  for (const item of ingredientsRaw) {
    if (!item || typeof item !== "object") return null;
    const ing = item as Record<string, unknown>;
    if (ing.amount === null || ing.amount === undefined) return null;
    const amount =
      typeof ing.amount === "number" ? ing.amount : Number(ing.amount);
    if (ing.unit === null || ing.unit === undefined) return null;
    const unit = ing.unit;
    const name = typeof ing.name === "string" ? ing.name.trim() : "";
    if (!Number.isFinite(amount) || amount <= 0 || !isValidUnit(unit) || !name) {
      return null;
    }
    ingredients.push({ amount, unit, name });
  }

  if (!Array.isArray(stepsRaw) || stepsRaw.length === 0) return null;
  const steps: string[] = [];
  for (const step of stepsRaw) {
    if (typeof step !== "string" || !step.trim()) return null;
    steps.push(step.trim());
  }

  return { ingredients_json: ingredients, instructions_json: steps };
}
