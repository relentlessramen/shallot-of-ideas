export type ComparisonSource = {
  id: string;
  name: string;
  /** 1–5 display stars */
  starRating: number;
  link: string;
  reviewSummary: string;
};

export type ComparisonMatrixRow = {
  variable: string;
  /** Values aligned with `sources` order */
  values: [string, string, string];
};

export type RecipeIngredient = {
  amount: number;
  unit: "g" | "ml";
  name: string;
};

export type DeepResearchComparison = {
  topic: string;
  sources: [ComparisonSource, ComparisonSource, ComparisonSource];
  matrix: ComparisonMatrixRow[];
  synthesizedRecipe: {
    title: string;
    ingredients: RecipeIngredient[];
    steps: string[];
  };
  summary: string;
};

/** Standout / “star meal” surfaced from chef or cookbook search */
export type StarRecipeMock = {
  /** Example searches that resolve to this standout (e.g. cookbook title or author name) */
  query: readonly [string, string];
  title: string;
  chef: string;
  source: string;
  reputationBadge: string;
  whyItsFamous: string;
  recipe: {
    ingredients: RecipeIngredient[];
    steps: string[];
  };
};

const MEZCLA_MATCH_TERMS = ["mezcla", "ixta belfrage", "ixta"] as const;

export const MOCK_STAR_RECIPE_MEZCLA: StarRecipeMock = {
  query: ["Mezcla", "Ixta Belfrage"],
  title: "Prawn and Habanero Lasagne",
  chef: "Ixta Belfrage",
  source: "Mezcla (Cookbook)",
  reputationBadge: "Viral Standout",
  whyItsFamous:
    "This is the dish everyone talks about: habanero and aromatics cut through a cream-and-tomato ragù so the prawns stay bright, while the layered pasta reads almost like a coastal take on classic lasagne. Heat, dairy, and shellfish shouldn’t get along this well—and yet.",
  recipe: {
    ingredients: [
      { amount: 45, unit: "ml", name: "Extra-virgin olive oil" },
      { amount: 40, unit: "g", name: "Unsalted butter" },
      { amount: 180, unit: "g", name: "Brown onion, finely diced" },
      { amount: 15, unit: "g", name: "Garlic cloves, minced" },
      { amount: 12, unit: "g", name: "Habanero chilli, very finely chopped (seeded if preferred)" },
      { amount: 2, unit: "g", name: "Fine sea salt (plus more to taste)" },
      { amount: 1, unit: "g", name: "Freshly ground black pepper" },
      { amount: 400, unit: "ml", name: "Tomato passata" },
      { amount: 15, unit: "ml", name: "Fish sauce" },
      { amount: 10, unit: "ml", name: "Lime juice" },
      { amount: 250, unit: "ml", name: "Double cream" },
      { amount: 320, unit: "g", name: "Raw king prawns, peeled and deveined" },
      { amount: 12, unit: "g", name: "Fresh dill, chopped" },
      { amount: 12, unit: "g", name: "Fresh flat-leaf parsley, chopped" },
      { amount: 180, unit: "g", name: "Dried lasagne sheets (no pre-cook)" },
      { amount: 120, unit: "g", name: "Mozzarella, torn" },
      { amount: 60, unit: "g", name: "Parmesan, finely grated" },
    ],
    steps: [
      "Heat the oven to 200°C fan (220°C conventional). Lightly oil a deep 20×28cm baking dish.",
      "Warm half the oil and butter in a wide pan over medium heat. Soften the onion with a pinch of salt until sweet and translucent, 10–12 minutes.",
      "Add garlic and habanero; cook 2 minutes until fragrant. Pour in passata, fish sauce, and plenty of pepper; simmer 12–15 minutes until slightly thickened.",
      "Stir in cream and lime juice; bring to a gentle simmer. Fold in prawns and most of the herbs; cook just until prawns turn opaque, 2–3 minutes. Adjust salt.",
      "Spread a thin layer of sauce in the dish, then alternate sheets, sauce, mozzarella, and parmesan, finishing with sauce and cheese on top.",
      "Bake 22–28 minutes until bubbling and golden at the edges. Rest 10 minutes, scatter remaining herbs, and serve.",
    ],
  },
};

/**
 * Returns the standout recipe mock when the query matches Mezcla / Ixta Belfrage.
 */
export function resolveStarRecipeSearch(raw: string): StarRecipeMock | null {
  const q = raw.trim().toLowerCase();
  if (!q) return null;
  for (const term of MEZCLA_MATCH_TERMS) {
    if (q.includes(term)) return MOCK_STAR_RECIPE_MEZCLA;
  }
  return null;
}

export const MOCK_DEEP_RESEARCH_BROWNIES: DeepResearchComparison = {
  topic: "Ultimate Fudgy Brownies",
  sources: [
    {
      id: "a",
      name: "Chef A",
      starRating: 5,
      link: "https://example.com/chef-a-brownies",
      reviewSummary:
        "Precise temperatures and European butter deliver a glossy, almost truffle-like crumb without cakey rebellion.",
    },
    {
      id: "b",
      name: "Famous Blog B",
      starRating: 4,
      link: "https://example.com/blog-b-brownies",
      reviewSummary:
        "One-bowl ease and a higher cocoa ratio make these reliably dark, though the crumb can skew slightly dry by day three.",
    },
    {
      id: "c",
      name: "Cookbook C",
      starRating: 4,
      link: "https://example.com/cookbook-c-brownies",
      reviewSummary:
        "Extra egg yolk and bread flour aim for chew; the method is forgiving, if a touch cautious on salt.",
    },
  ],
  matrix: [
    {
      variable: "Fat type",
      values: ["European-style butter + neutral oil", "All butter", "Butter + splash of oil"],
    },
    {
      variable: "Flour amount",
      values: ["95g AP", "110g AP", "85g bread flour"],
    },
    {
      variable: "Baking temp",
      values: ["165°C fan, 28–32 min", "175°C, 25 min", "160°C, 35 min"],
    },
    {
      variable: "Secret ingredient",
      values: ["Espresso powder + flaky salt finish", "Brown butter (optional)", "Extra yolk + vanilla paste"],
    },
    {
      variable: "Chocolate style",
      values: ["70% bar + Dutch cocoa", "Dutch cocoa only", "Mix of chips + natural cocoa"],
    },
  ],
  synthesizedRecipe: {
    title: "Ultimate Synthesized Fudgy Brownies",
    ingredients: [
      { amount: 180, unit: "g", name: "70% dark chocolate, chopped" },
      { amount: 115, unit: "g", name: "European-style unsalted butter" },
      { amount: 30, unit: "ml", name: "Neutral oil (e.g. grapeseed)" },
      { amount: 200, unit: "g", name: "Caster sugar" },
      { amount: 75, unit: "g", name: "Light brown sugar" },
      { amount: 3, unit: "g", name: "Fine sea salt" },
      { amount: 2, unit: "g", name: "Instant espresso powder" },
      { amount: 100, unit: "g", name: "Dutch-process cocoa powder" },
      { amount: 95, unit: "g", name: "Plain flour" },
      { amount: 3, unit: "g", name: "Baking powder" },
      { amount: 10, unit: "ml", name: "Vanilla extract" },
      { amount: 150, unit: "g", name: "Whole eggs (about 3 large), lightly beaten" },
    ],
    steps: [
      "Heat the oven to 165°C fan (185°C conventional). Line a 23cm square tin with parchment, leaving an overhang.",
      "Melt chocolate with butter and oil over gentle heat until glossy. Cool until just warm.",
      "Whisk both sugars into the chocolate mixture until the grit nearly disappears. Beat in the eggs, then the vanilla.",
      "Sift cocoa, flour, baking powder, salt, and espresso over the bowl. Fold until a few streaks remain—do not overmix.",
      "Pour into the tin, level, and bake until the centre reads 92–95°C or a skewer has a thin fudge film (28–32 minutes).",
      "Cool completely in the tin, then chill 1 hour for clean slices. Finish with flaky salt if you insist on being correct.",
    ],
  },
  summary:
    "Right: three earnest paths to the same chocolate wall, each convinced its butter percentage is the one true gospel. Chef A had discipline, the blog had swagger, and the cookbook played it safe like a vicar at a disco. This synthesis keeps the gloss and depth, reins in the flour before it turns smug, and applies heat with the calm of someone who has already accepted disappointment. It is not magic; it is arithmetic with fewer apologies—and that, frankly, is enough.",
};
