import type { RecipeGenre } from "@/lib/recipeCategories";

export type CookbookStandoutRecipe = {
  recipeName: string;
  /** Why this dish is the "star" of the book or chef's repertoire; cite Reddit / internet fame when relevant */
  significance: string;
  /** Mean rating out of 5, derived from evidence in the research payload when possible */
  meanRating: number;
  /** 2–3 sentences grounded in the Tavily / web research snippets */
  reviewSummary: string;
  /** Best-fit genre for this specific dish */
  category: RecipeGenre;
  /** Exactly one recipe in the list is the single most iconic / crowd-defining dish */
  isTheStar: boolean;
  /**
   * When the research shows Reddit threads, viral posts, or TikTok-style buzz, name it.
   * Use empty string when not applicable.
   */
  viralStatus: string;
  /** e.g. "Based on 4 reviews from NYT, Reddit, Epicurious, and Amazon" */
  calculationSource: string;
};

export type CookbookIndex = {
  bookTitle: string;
  author: string;
  coverUrl: string | null;
  standoutRecipes: CookbookStandoutRecipe[];
};
