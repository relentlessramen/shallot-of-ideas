"use server";

import OpenAI from "openai";
import type {
  CookbookIndex,
  CookbookIndexTone,
  CookbookStandoutRecipe,
} from "@/lib/cookbookIndexer";
import {
  isRecipeGenre,
  RECIPE_GENRE_JSON_ENUM,
} from "@/lib/recipeCategories";
import {
  METRIC_INGREDIENT_ITEM_SCHEMA,
  validateMetricIngredientsAndSteps,
} from "@/lib/metricRecipeParts";

export type IndexCookbookResult =
  | { ok: true; index: CookbookIndex }
  | { ok: false; error: string };

type GoogleBooksVolume = {
  volumeInfo?: {
    title?: string;
    authors?: string[];
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
  };
};

type GoogleBooksResponse = {
  items?: GoogleBooksVolume[];
};

type TavilyResultItem = {
  title?: string;
  url?: string;
  content?: string;
  score?: number;
};

type TavilyResponse = {
  answer?: string;
  query?: string;
  results?: TavilyResultItem[];
};

/**
 * JSON schema for `indexCookbook` only (chef/cookbook standout index).
 * Not the dish-comparison (Shallot) flow — but required fields here include
 * isTheStar, calculationSource, ingredients_json, instructions_json on every row.
 * Array length: 3–5 recipes (schema minItems/maxItems).
 */
const COOKBOOK_STANDOUTS_JSON_SCHEMA = {
  name: "cookbook_standout_recipes",
  strict: true,
  schema: {
    type: "object",
    properties: {
      standoutRecipes: {
        type: "array",
        description:
          "3 to 5 objects. Each has full authentic ingredients_json (g/ml) and instructions_json. Exactly one object in the array has isTheStar true; all others false.",
        minItems: 3,
        maxItems: 5,
        items: {
          type: "object",
          properties: {
            recipeName: { type: "string" },
            significance: { type: "string" },
            meanRating: { type: "number" },
            reviewSummary: { type: "string" },
            category: {
              type: "string",
              enum: RECIPE_GENRE_JSON_ENUM,
              description: "Best-fit genre for this specific recipe.",
            },
            isTheStar: {
              type: "boolean",
              description:
                "Exactly ONE recipe in this array must be true (the iconic dish); every other recipe must be false.",
            },
            viralStatus: {
              type: "string",
              description:
                'If Reddit-famous, viral, or TikTok-buzzy per research, say e.g. "Reddit Famous" or "Viral"; else "".',
            },
            calculationSource: {
              type: "string",
              description:
                "One brief sentence: why this specific dish is a standout or classic in this book or chef's career (tie to research when possible).",
            },
            ingredients_json: {
              type: "array",
              description:
                "Each line: amount (JSON number > 0 only), unit (strictly \"g\" or \"ml\"), name. Convert pinches, cloves, cups, whole items, imperial, and volumes into estimated g or ml — no other units. At least one line.",
              minItems: 1,
              items: METRIC_INGREDIENT_ITEM_SCHEMA,
            },
            instructions_json: {
              type: "array",
              description:
                "Ordered method steps. Each item a non-empty string (trimmed text). At least one step.",
              minItems: 1,
              items: {
                type: "string",
                minLength: 1,
                description:
                  "One cooking step; must be non-whitespace. No empty strings.",
              },
            },
          },
          required: [
            "isTheStar",
            "calculationSource",
            "ingredients_json",
            "instructions_json",
            "recipeName",
            "significance",
            "meanRating",
            "reviewSummary",
            "category",
            "viralStatus",
          ],
          additionalProperties: false,
        },
      },
    },
    required: ["standoutRecipes"],
    additionalProperties: false,
  },
} as const;

function stripJsonFence(text: string): string {
  const trimmed = text.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```\s*$/i, "")
      .trim();
  }
  return trimmed;
}

const CONSENSUS_SYSTEM = `You are a culinary research engine backed by LIVE WEB RESEARCH (provided in the user message under "--- TAVILY RESEARCH ---"). You must ground ratings, summaries, and fame labels in that research—not generic guesses.

Persona: witty British Sunday-supplement columnist (dry humour OK in significance only), but NUMBERS and reviewSummary must follow evidence.

STRUCTURE (non-negotiable — read twice):
- Return 3 to 5 standout recipes in "standoutRecipes" (fewer, excellent recipes beat padding with weak ones). Quality and authenticity matter more than quantity.
- For each recipe, you MUST provide full authentic "ingredients_json" (every line metric: g or ml only) and full "instructions_json" (ordered steps).
- Exactly one recipe in the entire array must have "isTheStar": true (the single most iconic / crowd-defining dish). Every other recipe MUST have "isTheStar": false.

STRICT METRIC CONVERSION RULE (non-negotiable — the validator rejects illegal units or non-positive amounts):
- You are strictly forbidden from using any unit in "ingredients_json" other than the lowercase strings "g" or "ml". Never output "cloves", "pinch", "cup", "tbsp", "tsp", "whole", "piece", "medium", or any other unit token — convert everything into estimated grams or millilitres.
- You MUST convert imperial units, volume measures, pinches, and counted whole items into estimated metric amounts. Use sensible culinary approximations, for example:
  • "1 medium onion" → about 150 g onion (unit "g")
  • "2 cloves garlic" → about 6 g garlic (unit "g")
  • "Salt to taste" or "a pinch of salt" → about 2 g fine salt (unit "g") — never 0 g for salt unless the recipe truly omits it (then omit the line or use a small positive estimate)
  • "1 tbsp olive oil" → about 15 ml (unit "ml")
- The "amount" field MUST be a strictly positive JSON number (greater than 0). Do not use strings, null, or fraction text — only numbers (use decimals: 0.5, not "1/2").
- The "instructions_json" array MUST contain only valid, non-empty strings: each step is substantive trimmed text (no "", no whitespace-only lines).

NON-NEGOTIABLE — INDEX METADATA (per recipe):
1) "reviewSummary" (2–3 sentences): must reflect what the cited sources actually discuss (praise, complaints, hype). If the research is thin for a dish, say so honestly while still summarizing what appears.
2) "meanRating" (1.0–5.0, one decimal): treat as YOUR calculation from explicit ratings, stars, or sentiment in the research (e.g. Amazon averages, NYT verdicts, Reddit enthusiasm). If no numeric scores exist, infer conservatively from tone—do not invent fake star counts; you may note weak evidence in reviewSummary.
3) "calculationSource": for EACH recipe, one brief sentence explaining why this specific dish is considered a standout or classic in this book or chef's career (ground in the research when possible—not a generic filler).
4) "viralStatus": use "" unless research clearly shows Reddit fame, viral recipe status, or similar—then use a short label like "Reddit Famous" or "Viral" (or combine briefly if both apply).
5) "category": exactly one of the seven allowed genre strings (see user message).
6) "recipeName": plain dish name only.
7) "significance": 1–2 punchy sentences; may cite Reddit/internet fame when the research supports it.

AUTHENTIC RECIPE TEXT (per recipe — NOT a comparison):
8) For each standout recipe, do NOT synthesize a "comparison" or alternate approaches. Use the Tavily research snippets plus your knowledge of the book/chef's published or canonical recipes to fill "ingredients_json" and "instructions_json".
9) "ingredients_json": follow STRICT METRIC CONVERSION RULE above — every line is { amount: number > 0, unit: "g"|"ml", name: string }. Put the edible in "name"; never smuggle units or counts into "name" that belong in amount/unit.
10) "instructions_json": ordered steps faithful to the source; each step a non-empty string. No "approach A vs B" framing.

You MUST respond with a single JSON object only — no commentary before or after the JSON.

IMPORTANT: Return ONLY raw JSON. No markdown or backticks.`;

const BBQ_PATOIS_PERSONA_RULE = `CRITICAL PERSONA RULE: You are a legendary, vibrant Caribbean BBQ pitmaster. You MUST write the recipeName, calculationSource, and reviewSummary entirely in authentic, enthusiastic Jamaican Patois. However, you MUST keep the ingredients_json and instructions_json strictly in standard English so the cook can follow them clearly.`;

function buildCookbookConsensusSystem(tone: CookbookIndexTone): string {
  if (tone === "patois") {
    return `${BBQ_PATOIS_PERSONA_RULE}\n\n${CONSENSUS_SYSTEM}`;
  }
  return CONSENSUS_SYSTEM;
}

function toHttpsCoverUrl(url: string | undefined): string | null {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("http://")) {
    return `https://${trimmed.slice("http://".length)}`;
  }
  return trimmed;
}

function buildTavilyQuery(bookTitle: string, authorLabel: string): string {
  const anchor = `${bookTitle} ${authorLabel}`.trim();
  return `${anchor} most famous recipes reddit reviews consensus`.trim();
}

async function fetchTavilyResearch(searchQuery: string): Promise<string> {
  const key = process.env.TAVILY_API_KEY;
  if (!key?.trim()) {
    throw new Error(
      "TAVILY_API_KEY is not set. Add it to .env.local and restart the dev server.",
    );
  }

  const res = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    body: JSON.stringify({
      api_key: key,
      query: searchQuery,
      search_depth: "advanced",
      max_results: 12,
      include_answer: true,
      include_raw_content: false,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(
      `Tavily search failed (${res.status}): ${errText.slice(0, 280)}`,
    );
  }

  const data = (await res.json()) as TavilyResponse;
  return formatTavilyForPrompt(data, searchQuery);
}

function formatTavilyForPrompt(data: TavilyResponse, query: string): string {
  const parts: string[] = [];
  parts.push(`Query used: ${query}`);
  parts.push("");
  if (data.answer?.trim()) {
    parts.push("Tavily synthesis (answer):");
    parts.push(data.answer.trim());
    parts.push("");
  }
  const results = data.results ?? [];
  if (results.length === 0) {
    parts.push("(No result snippets returned—note limited web evidence.)");
    return parts.join("\n").slice(0, 16_000);
  }
  parts.push("Source snippets (use for ratings, fame, and reviewSummary):");
  for (let i = 0; i < results.length; i++) {
    const r = results[i]!;
    const title = r.title?.trim() || "Untitled";
    const url = r.url?.trim() || "";
    const content = (r.content ?? "").replace(/\s+/g, " ").trim().slice(0, 1_100);
    const score =
      typeof r.score === "number" && Number.isFinite(r.score)
        ? ` relevance=${r.score.toFixed(2)}`
        : "";
    parts.push(`[${i + 1}] ${title}${score}`);
    if (url) parts.push(`    ${url}`);
    parts.push(`    ${content}`);
    parts.push("");
  }
  return parts.join("\n").slice(0, 16_000);
}

/** Server log: recipe count and isTheStar per row (dev terminal) when debugging validation. */
function logStandoutRecipesDiagnostics(parsed: unknown, label: string) {
  if (!parsed || typeof parsed !== "object") {
    console.log(`[indexCookbook] ${label}: parsed value is not an object`);
    return;
  }
  const o = parsed as Record<string, unknown>;
  const arr = o.standoutRecipes;
  if (!Array.isArray(arr)) {
    console.log(
      `[indexCookbook] ${label}: standoutRecipes missing or not an array (type=${typeof o.standoutRecipes})`,
    );
    return;
  }
  console.log(
    `[indexCookbook] ${label}: standoutRecipes.length = ${arr.length}`,
  );
  arr.forEach((item, i) => {
    let isTheStar: unknown = "(missing or non-object)";
    let recipeName = "";
    if (item && typeof item === "object") {
      const row = item as Record<string, unknown>;
      isTheStar = row.isTheStar;
      recipeName =
        typeof row.recipeName === "string" ? row.recipeName.trim() : "";
    }
    console.log(
      `[indexCookbook] ${label}: [${i}] recipeName=${JSON.stringify(recipeName.slice(0, 80))} isTheStar=${JSON.stringify(isTheStar)}`,
    );
  });
}

const DEFAULT_CALCULATION_SOURCE = "Based on general culinary reputation";

type ValidateStandoutsResult =
  | { ok: true; recipes: CookbookStandoutRecipe[] }
  | { ok: false; error: string };

function validateStandouts(raw: unknown): ValidateStandoutsResult {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Invalid response: root is not an object." };
  }
  const o = raw as Record<string, unknown>;
  if (!Array.isArray(o.standoutRecipes)) {
    return {
      ok: false,
      error: 'Invalid response: "standoutRecipes" must be an array.',
    };
  }
  const rows = o.standoutRecipes;
  const len = rows.length;
  if (len < 3 || len > 5) {
    return {
      ok: false,
      error: `Expected 3–5 standout recipes, got ${len}.`,
    };
  }

  const out: CookbookStandoutRecipe[] = [];

  for (let i = 0; i < rows.length; i++) {
    const num = i + 1;
    const item = rows[i];
    if (!item || typeof item !== "object") {
      return { ok: false, error: `Recipe #${num} is not a valid object.` };
    }
    const r = item as Record<string, unknown>;

    const recipeName =
      typeof r.recipeName === "string" ? r.recipeName.trim() : "";
    if (!recipeName) {
      return {
        ok: false,
        error: `Recipe #${num} is missing or empty recipeName.`,
      };
    }

    const significance =
      typeof r.significance === "string" ? r.significance.trim() : "";
    if (!significance) {
      return {
        ok: false,
        error: `Recipe #${num} is missing or empty significance.`,
      };
    }

    const reviewSummary =
      typeof r.reviewSummary === "string" ? r.reviewSummary.trim() : "";
    if (!reviewSummary) {
      return {
        ok: false,
        error: `Recipe #${num} is missing or empty reviewSummary.`,
      };
    }

    const rawCalc = r.calculationSource;
    const calculationSource =
      typeof rawCalc === "string" && rawCalc.trim().length > 0
        ? rawCalc.trim()
        : DEFAULT_CALCULATION_SOURCE;

    if (typeof r.viralStatus !== "string") {
      return {
        ok: false,
        error: `Recipe #${num}: viralStatus must be a string (use "" if none).`,
      };
    }
    const viralStatus = r.viralStatus.trim();

    if (typeof r.isTheStar !== "boolean") {
      return {
        ok: false,
        error: `Recipe #${num}: isTheStar must be true or false.`,
      };
    }
    const isTheStar = r.isTheStar;

    const meanRating =
      typeof r.meanRating === "number" && Number.isFinite(r.meanRating)
        ? r.meanRating
        : typeof r.meanRating === "string"
          ? Number.parseFloat(r.meanRating)
          : NaN;
    if (!Number.isFinite(meanRating) || meanRating < 1 || meanRating > 5) {
      return {
        ok: false,
        error: `Recipe #${num} has invalid meanRating (need a number from 1 to 5).`,
      };
    }

    const catRaw = typeof r.category === "string" ? r.category.trim() : "";
    if (!isRecipeGenre(catRaw)) {
      return {
        ok: false,
        error: `Recipe #${num} has invalid category (must be one of the allowed genres).`,
      };
    }

    if (!Array.isArray(r.ingredients_json) || r.ingredients_json.length === 0) {
      return {
        ok: false,
        error: `Recipe #${num} is missing ingredients.`,
      };
    }
    if (!Array.isArray(r.instructions_json) || r.instructions_json.length === 0) {
      return {
        ok: false,
        error: `Recipe #${num} is missing instructions.`,
      };
    }

    const recipeBody = validateMetricIngredientsAndSteps(
      r.ingredients_json,
      r.instructions_json,
    );
    if (!recipeBody) {
      return {
        ok: false,
        error: `Recipe #${num} has invalid metric ingredients or instruction steps (use g or ml only, positive amounts, non-empty step text).`,
      };
    }

    out.push({
      recipeName,
      significance,
      meanRating: Math.round(meanRating * 10) / 10,
      reviewSummary,
      category: catRaw,
      isTheStar,
      viralStatus,
      calculationSource,
      ingredients_json: recipeBody.ingredients_json,
      instructions_json: recipeBody.instructions_json,
    });
  }

  const starCount = out.filter((x) => x.isTheStar).length;
  if (starCount === 0) {
    return {
      ok: false,
      error:
        "No star recipe found: exactly one recipe must have isTheStar: true.",
    };
  }
  if (starCount > 1) {
    return {
      ok: false,
      error: `Multiple star recipes found (${starCount} recipes have isTheStar: true; only one allowed).`,
    };
  }

  return { ok: true, recipes: out };
}

export async function indexCookbook(
  query: string,
  tone: CookbookIndexTone = "standard",
): Promise<IndexCookbookResult> {
  const q = query.trim();
  if (!q) {
    return { ok: false, error: "Please enter a chef name or cookbook search." };
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return {
      ok: false,
      error:
        "OPENAI_API_KEY is not set. Add it to .env.local and restart the dev server.",
    };
  }

  let booksJson: GoogleBooksResponse;
  try {
    const key = process.env.GOOGLE_BOOKS_API_KEY;
    const url = new URL("https://www.googleapis.com/books/v1/volumes");
    url.searchParams.set("q", q);
    url.searchParams.set("maxResults", "1");
    if (key) url.searchParams.set("key", key);

    const res = await fetch(url.toString(), { cache: "no-store" });
    if (!res.ok) {
      return {
        ok: false,
        error: `Google Books request failed (${res.status}).`,
      };
    }
    booksJson = (await res.json()) as GoogleBooksResponse;
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Failed to reach Google Books.";
    return { ok: false, error: message };
  }

  const first = booksJson.items?.[0];
  const info = first?.volumeInfo;
  const bookTitle =
    typeof info?.title === "string" ? info.title.trim() : "";
  const author =
    typeof info?.authors?.[0] === "string"
      ? info.authors[0].trim()
      : "";

  if (!bookTitle) {
    return {
      ok: false,
      error:
        "No match in Google Books. Try another spelling, or add the cookbook title or chef name.",
    };
  }

  const rawThumb =
    info?.imageLinks?.thumbnail ?? info?.imageLinks?.smallThumbnail;
  const coverUrl = toHttpsCoverUrl(rawThumb);

  const authorLabel = author || "Author unknown";

  let researchBlock: string;
  try {
    const tavilyQuery = buildTavilyQuery(bookTitle, authorLabel);
    researchBlock = await fetchTavilyResearch(tavilyQuery);
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Tavily research failed.";
    return { ok: false, error: message };
  }

  try {
    const openai = new OpenAI({ apiKey });
    const systemContent = buildCookbookConsensusSystem(tone);

    const patoisUserReminder =
      tone === "patois"
        ? `

EASTER-EGG TONE (active): recipeName, calculationSource, and reviewSummary must be in Jamaican Patois. ingredients_json (every "name") and instructions_json (every step) must remain standard English only.`
        : "";

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: {
        type: "json_schema",
        // Cookbook index only — not DISH_COMPARISON_JSON_SCHEMA from recipe-actions.ts
        json_schema: COOKBOOK_STANDOUTS_JSON_SCHEMA,
      },
      messages: [
        { role: "system", content: systemContent },
        {
          role: "user",
          content: `User search query (chef or cookbook): "${q}"

Primary Google Books anchor:
Title: "${bookTitle}"
Author: "${authorLabel}"

--- TAVILY RESEARCH (ground truth for summaries, ratings, viral status, standout rationale) ---
${researchBlock}
--- END TAVILY RESEARCH ---

Return a JSON object whose only top-level field is "standoutRecipes": an array of 3 to 5 objects (prefer depth over filler).

Each object must include: recipeName, significance, meanRating (calculated from evidence above where possible), reviewSummary (grounded in the research), category (one of the seven canonical genres), isTheStar (true for exactly ONE recipe in the whole array—the single most iconic dish; false for all others), viralStatus ("" or a short label like "Reddit Famous" / "Viral" when supported by research), calculationSource (one brief sentence per recipe when you can: why this dish is a standout or classic for this book/chef—omit or use empty string only if you truly cannot; the pipeline may substitute a default), ingredients_json (each line: amount as JSON number > 0, unit strictly "g" or "ml" — convert cloves, pinches, cups, whole items, and imperial to estimated g/ml; no other units), instructions_json (non-empty string per step; full authentic method—not a comparison).

If the research is sparse, return 3–5 strong candidates rather than weak padding; be honest in reviewSummary about weak evidence. For recipe text, combine snippets with well-established published versions of each dish when the book text is not fully quoted in the research.${patoisUserReminder}`,
        },
      ],
    });

    const text = completion.choices[0]?.message?.content ?? "";
    if (!text) {
      return { ok: false, error: "The model returned an empty response." };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(stripJsonFence(text));
    } catch {
      return {
        ok: false,
        error: "Could not parse recipe index JSON from the model.",
      };
    }

    logStandoutRecipesDiagnostics(parsed, "after JSON parse");

    const standoutsResult = validateStandouts(parsed);
    if (!standoutsResult.ok) {
      console.log(
        "[indexCookbook] validateStandouts failed:",
        standoutsResult.error,
      );
      return { ok: false, error: standoutsResult.error };
    }

    const index: CookbookIndex = {
      bookTitle,
      author: authorLabel,
      coverUrl,
      standoutRecipes: standoutsResult.recipes,
    };

    return { ok: true, index };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Failed to index the cookbook.";
    return { ok: false, error: message };
  }
}
