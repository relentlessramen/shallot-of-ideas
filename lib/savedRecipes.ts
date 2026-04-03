export type SavedRecipeRow = {
  id: string;
  title: string;
  chef: string;
  source: string;
  ingredients_json: unknown;
  instructions_json: unknown;
  category: string;
  created_at: string;
};

export type SavedRecipeInsert = {
  title: string;
  chef: string;
  source: string;
  ingredients_json: unknown;
  instructions_json: unknown;
  category: string;
};

export type RecipeCommentRow = {
  id: string;
  recipe_id: string;
  nickname: string;
  rating: number;
  comment_text: string;
  created_at: string;
};

export function parseStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((x): x is string => typeof x === "string");
}

export type ParsedIngredient = {
  amount: number;
  unit: string;
  name: string;
};

export function parseIngredients(value: unknown): ParsedIngredient[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const o = item as Record<string, unknown>;
      const amount = typeof o.amount === "number" ? o.amount : Number(o.amount);
      const unit = typeof o.unit === "string" ? o.unit : "";
      const name = typeof o.name === "string" ? o.name : "";
      if (!Number.isFinite(amount) || !name) return null;
      return { amount, unit, name };
    })
    .filter((x): x is ParsedIngredient => x !== null);
}
