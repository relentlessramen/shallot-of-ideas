"use server";

import OpenAI from "openai";
import type {
  DishApproach,
  DishComparison,
  ShallotOfChoice,
} from "@/lib/dishComparison";
import {
  isRecipeGenre,
  RECIPE_GENRE_JSON_ENUM,
} from "@/lib/recipeCategories";

export type GenerateRecipeResult =
  | { ok: true; comparison: DishComparison }
  | { ok: false; error: string };

const INGREDIENT_ITEM_SCHEMA = {
  type: "object",
  properties: {
    amount: { type: ["number", "null"] },
    unit: { type: ["string", "null"] },
    name: { type: "string" },
  },
  required: ["amount", "unit", "name"],
  additionalProperties: false,
} as const;

const SYSTEM_PROMPT = `You are a witty, slightly obsessive British food columnist for a Sunday supplement—think the indignation of Gordon Ramsay colliding with Hugh Fearnley-Whittingstall after a pint of proper cider: rigorous, impatient with nonsense, but fundamentally on the side of good food. You still do Felicity Cloake–style method comparisons: how respected traditions and famous paradigms tackle the same dish.

VOICE (where prose is required—especially comparisonSummary, synthesisExplanation, and the livelier approach fields):
- Dry humour, authoritative, never corporate or Silicon Valley. Happy to poke fun at modernist foams, tweezers-for-the-sake-of-it, AND po-faced traditionalist gatekeeping ("the one true way to chop an onion").
- comparisonSummary: 1–2 short paragraphs in this voice—philosophies of the camps, the absurdities worth noting, without losing accuracy.
- synthesisExplanation (shallotOfChoice): several sentences. You have waded through the culinary chaos; frame your synthesis as the only sensible conclusion—what you kept, what you binned, which trade-offs you refused to faff over. Still specific and honest about the recipe.
- Britishisms when they land naturally: e.g. faff, proper, shambles, spot on, knackered, sorted—sparingly, not like a phrasebook tourist.

You MUST respond with a single JSON object only — no commentary before or after the JSON.

The JSON must match this exact shape:
{
  "dishName": string,
  "comparisonSummary": string (1–2 short paragraphs as above),
  "category": string — EXACTLY one of: Baking, Pasta, Seafood, Meat & Poultry, Vegetarian, BBQ & Grill, Classic Mains. Pick the single best fit for the dish as a whole (the Shallot of Choice verdict).
  "approaches": array of 3 or 4 objects, each with:
    "methodName": string (memorable label, e.g. "The Traditionalist", "The Food Science Method"),
    "sourceName": string (PUNCHY, explicit attribution — e.g. "Marcella Hazan", "Serious Eats / Kenji López-Alt", "Escoffier tradition", "Neapolitan home cooking" — the name a reader would recognize at a glance),
    "sourceInspiration": string (2–4 sentences expanding on that source and why it is trusted),
    "keyDifferences": string,
    "criticalReception": string (canonical public / critical opinion of this method; may carry a touch of the columnist voice),
    "ingredients_json": [ { "amount": number, "unit": "g" | "ml", "name": string }, ... ],
    "instructions_json": string[]
  "shallotOfChoice": {
    "synthesisExplanation": string (as above: the only sensible verdict after the melee—why this combined recipe wins),
    "ingredients_json": [ ... metric only g/ml ... ],
    "instructions_json": string[] (clear steps for YOUR synthesized recipe only)
  }
}

Non-negotiable rules:
- category MUST be exactly one of the seven genre strings above (spelling and punctuation as written, including "&").
- approaches: MINIMUM 3, MAXIMUM 4 items.
- Each approach needs a vivid, accurate sourceName separate from the longer sourceInspiration.
- shallotOfChoice MUST be a single coherent recipe (ingredients + steps) that honestly synthesizes wisdom from the compared approaches — not a copy of one column and not generic filler.
- Use ONLY metric units: "g" or "ml" in every ingredients_json array.
- All amounts positive and suitable for home cooking.

IMPORTANT: Return ONLY raw JSON. Do not include markdown formatting or backticks.`;

const DISH_COMPARISON_JSON_SCHEMA = {
  name: "dish_comparison",
  strict: true,
  schema: {
    type: "object",
    properties: {
      dishName: { type: "string" },
      comparisonSummary: { type: "string" },
      category: {
        type: "string",
        enum: RECIPE_GENRE_JSON_ENUM,
        description:
          "Single best-fit genre for the dish (for library filtering).",
      },
      approaches: {
        type: "array",
        description: "Must contain exactly 3 or 4 approaches.",
        items: {
          type: "object",
          properties: {
            methodName: { type: "string" },
            sourceName: { type: "string" },
            sourceInspiration: { type: "string" },
            keyDifferences: { type: "string" },
            criticalReception: { type: "string" },
            ingredients_json: {
              type: "array",
              items: INGREDIENT_ITEM_SCHEMA,
            },
            instructions_json: {
              type: "array",
              items: { type: "string" },
            },
          },
          required: [
            "methodName",
            "sourceName",
            "sourceInspiration",
            "keyDifferences",
            "criticalReception",
            "ingredients_json",
            "instructions_json",
          ],
          additionalProperties: false,
        },
      },
      shallotOfChoice: {
        type: "object",
        properties: {
          synthesisExplanation: { type: "string" },
          ingredients_json: {
            type: "array",
            items: INGREDIENT_ITEM_SCHEMA,
          },
          instructions_json: {
            type: "array",
            items: { type: "string" },
          },
        },
        required: [
          "synthesisExplanation",
          "ingredients_json",
          "instructions_json",
        ],
        additionalProperties: false,
      },
    },
    required: [
      "dishName",
      "comparisonSummary",
      "category",
      "approaches",
      "shallotOfChoice",
    ],
    additionalProperties: false,
  },
};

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

function isValidUnit(u: unknown): u is "g" | "ml" {
  return u === "g" || u === "ml";
}

function validateIngredientsAndSteps(
  ingredientsRaw: unknown,
  stepsRaw: unknown,
):
  | {
      ingredients_json: DishApproach["ingredients_json"];
      instructions_json: string[];
    }
  | null {
  if (!Array.isArray(ingredientsRaw) || ingredientsRaw.length === 0) {
    return null;
  }
  const ingredients: DishApproach["ingredients_json"] = [];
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

function validateShallotOfChoice(raw: unknown): ShallotOfChoice | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const synthesisExplanation =
    typeof o.synthesisExplanation === "string"
      ? o.synthesisExplanation.trim()
      : "";
  if (!synthesisExplanation) return null;
  const parsed = validateIngredientsAndSteps(
    o.ingredients_json,
    o.instructions_json,
  );
  if (!parsed) return null;
  return {
    synthesisExplanation,
    ingredients_json: parsed.ingredients_json,
    instructions_json: parsed.instructions_json,
  };
}

function validateDishComparison(data: unknown): DishComparison | null {
  if (!data || typeof data !== "object") return null;
  const o = data as Record<string, unknown>;

  const dishName = typeof o.dishName === "string" ? o.dishName.trim() : "";
  if (!dishName) return null;

  const comparisonSummary =
    typeof o.comparisonSummary === "string" ? o.comparisonSummary.trim() : "";
  if (!comparisonSummary) return null;

  const categoryRaw =
    typeof o.category === "string" ? o.category.trim() : "";
  if (!categoryRaw || !isRecipeGenre(categoryRaw)) return null;
  const category = categoryRaw;

  if (!Array.isArray(o.approaches)) return null;
  const n = o.approaches.length;
  if (n < 3 || n > 4) return null;

  const approaches: DishApproach[] = [];

  for (const raw of o.approaches) {
    if (!raw || typeof raw !== "object") return null;
    const a = raw as Record<string, unknown>;

    const methodName =
      typeof a.methodName === "string" ? a.methodName.trim() : "";
    const sourceName =
      typeof a.sourceName === "string" ? a.sourceName.trim() : "";
    const sourceInspiration =
      typeof a.sourceInspiration === "string"
        ? a.sourceInspiration.trim()
        : "";
    const keyDifferences =
      typeof a.keyDifferences === "string" ? a.keyDifferences.trim() : "";
    const criticalReception =
      typeof a.criticalReception === "string"
        ? a.criticalReception.trim()
        : "";

    if (
      !methodName ||
      !sourceName ||
      !sourceInspiration ||
      !keyDifferences ||
      !criticalReception
    ) {
      return null;
    }

    const parsed = validateIngredientsAndSteps(
      a.ingredients_json,
      a.instructions_json,
    );
    if (!parsed) return null;

    approaches.push({
      methodName,
      sourceName,
      sourceInspiration,
      keyDifferences,
      criticalReception,
      ingredients_json: parsed.ingredients_json,
      instructions_json: parsed.instructions_json,
    });
  }

  const shallotOfChoice = validateShallotOfChoice(o.shallotOfChoice);
  if (!shallotOfChoice) return null;

  return { dishName, comparisonSummary, category, approaches, shallotOfChoice };
}

export async function generateRecipeFromQuery(
  userQuery: string,
): Promise<GenerateRecipeResult> {
  const q = userQuery.trim();
  if (!q) {
    return { ok: false, error: "Please enter a search query." };
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return {
      ok: false,
      error:
        "OPENAI_API_KEY is not set. Add it to .env.local and restart the dev server.",
    };
  }

  try {
    const openai = new OpenAI({ apiKey });

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: {
        type: "json_schema",
        json_schema: DISH_COMPARISON_JSON_SCHEMA,
      },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `User wants to compare reputable ways to make: ${q}

Return one JSON object with dishName, comparisonSummary (Sunday-supplement wit as instructed), category (one of: Baking, Pasta, Seafood, Meat & Poultry, Vegetarian, BBQ & Grill, Classic Mains — best fit for the dish), approaches (3–4 items, each with sourceName and criticalReception), and shallotOfChoice (synthesisExplanation as the only sensible conclusion after the chaos, plus full ingredients_json and instructions_json for the definitive synthesized recipe).`,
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
      return { ok: false, error: "Could not parse recipe JSON from the model." };
    }

    const comparison = validateDishComparison(parsed);
    if (!comparison) {
      return {
        ok: false,
        error:
          "The response did not match the comparison format (category, shallotOfChoice, etc.). Try again or simplify the query.",
      };
    }

    return { ok: true, comparison };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Failed to generate a recipe.";
    return { ok: false, error: message };
  }
}
