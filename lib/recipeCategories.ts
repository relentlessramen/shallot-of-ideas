/** Canonical library / AI categorization genres (exact strings for DB + OpenAI enum). */
export const RECIPE_GENRES = [
  "Baking",
  "Pasta",
  "Seafood",
  "Meat & Poultry",
  "Vegetarian",
  "BBQ & Grill",
  "Classic Mains",
] as const;

export type RecipeGenre = (typeof RECIPE_GENRES)[number];

/** OpenAI JSON Schema `enum` requires a non-empty tuple. */
export const RECIPE_GENRE_JSON_ENUM: [RecipeGenre, ...RecipeGenre[]] = [
  RECIPE_GENRES[0],
  RECIPE_GENRES[1],
  RECIPE_GENRES[2],
  RECIPE_GENRES[3],
  RECIPE_GENRES[4],
  RECIPE_GENRES[5],
  RECIPE_GENRES[6],
];

export function isRecipeGenre(value: string): value is RecipeGenre {
  return (RECIPE_GENRES as readonly string[]).includes(value);
}

const ALIASES: Record<string, RecipeGenre> = {
  "meat and poultry": "Meat & Poultry",
  "meat & poultry": "Meat & Poultry",
  bbq: "BBQ & Grill",
  "bbq and grill": "BBQ & Grill",
  "bbq & grill": "BBQ & Grill",
  grill: "BBQ & Grill",
  baking: "Baking",
  pasta: "Pasta",
  seafood: "Seafood",
  vegetarian: "Vegetarian",
  "classic mains": "Classic Mains",
  classic: "Classic Mains",
};

/** Normalize migration / loose model output to a canonical genre. */
export function normalizeRecipeGenre(raw: string): RecipeGenre | null {
  const t = raw.trim();
  if (isRecipeGenre(t)) return t;
  const lower = t.toLowerCase();
  const alias = ALIASES[lower as keyof typeof ALIASES];
  if (alias) return alias;
  for (const g of RECIPE_GENRES) {
    if (g.toLowerCase() === lower) return g;
  }
  return null;
}

export function recipeNeedsCategoryMigration(category: string | null | undefined): boolean {
  if (category == null) return true;
  const t = category.trim();
  if (t === "") return true;
  if (t === "shallot-of-choice") return true;
  return !isRecipeGenre(t);
}
