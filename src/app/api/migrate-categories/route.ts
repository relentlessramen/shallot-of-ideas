import { NextResponse } from "next/server";
import OpenAI from "openai";
import {
  normalizeRecipeGenre,
  RECIPE_GENRE_JSON_ENUM,
  recipeNeedsCategoryMigration,
} from "@/lib/recipeCategories";
import type { SavedRecipeRow } from "@/lib/savedRecipes";
import { parseStringArray } from "@/lib/savedRecipes";
import { createSupabaseClient } from "@/lib/supabaseClient";

export const maxDuration = 300;

const CATEGORY_REPLY_SCHEMA = {
  name: "library_category_pick",
  strict: true,
  schema: {
    type: "object",
    properties: {
      category: {
        type: "string",
        enum: RECIPE_GENRE_JSON_ENUM,
      },
    },
    required: ["category"],
    additionalProperties: false,
  },
} as const;

function buildDescription(row: SavedRecipeRow): string {
  const lines = [
    `Title: ${row.title}`,
    `Chef / credit: ${row.chef}`,
    `Source: ${row.source}`,
  ];
  const steps = parseStringArray(row.instructions_json);
  if (steps.length > 0) {
    lines.push(
      "Instructions (excerpt):",
      steps.slice(0, 12).join("\n"),
    );
  }
  return lines.join("\n");
}

function authorize(request: Request): boolean {
  const secret = process.env.MIGRATE_CATEGORIES_SECRET;
  if (!secret) return false;
  const header = request.headers.get("x-migrate-secret");
  const url = new URL(request.url);
  const query = url.searchParams.get("secret");
  return header === secret || query === secret;
}

async function categorizeRow(
  openai: OpenAI,
  row: SavedRecipeRow,
): Promise<string | null> {
  const body = buildDescription(row);
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    response_format: {
      type: "json_schema",
      json_schema: CATEGORY_REPLY_SCHEMA,
    },
    messages: [
      {
        role: "system",
        content: `You classify saved recipes for a home library. Pick exactly ONE category from the allowed enum — the single best fit.

Allowed genres (exact strings): ${RECIPE_GENRE_JSON_ENUM.join(", ")}.

Return only JSON matching the schema with the "category" field.`,
      },
      {
        role: "user",
        content: `Which of these categories best fits this dish?\n\n${body}`,
      },
    ],
  });

  const text = completion.choices[0]?.message?.content?.trim() ?? "";
  if (!text) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const c = (parsed as { category?: string }).category;
  if (typeof c !== "string") return null;
  return normalizeRecipeGenre(c);
}

export async function POST(request: Request) {
  return runMigration(request);
}

export async function GET(request: Request) {
  return runMigration(request);
}

async function runMigration(request: Request) {
  if (!process.env.MIGRATE_CATEGORIES_SECRET) {
    return NextResponse.json(
      {
        error:
          "Set MIGRATE_CATEGORIES_SECRET in .env.local (and restart the dev server), then call this route with ?secret=YOUR_SECRET or header x-migrate-secret.",
      },
      { status: 503 },
    );
  }

  if (!authorize(request)) {
    return NextResponse.json(
      { error: "Unauthorized. Provide matching secret via ?secret= or x-migrate-secret header." },
      { status: 401 },
    );
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is not set." },
      { status: 503 },
    );
  }

  const supabase = createSupabaseClient();
  const { data: rows, error: fetchError } = await supabase
    .from("saved_recipes")
    .select(
      "id, title, chef, source, ingredients_json, instructions_json, category, recipe_kind, created_at",
    );

  if (fetchError) {
    return NextResponse.json(
      { error: fetchError.message },
      { status: 500 },
    );
  }

  const all = (rows ?? []) as SavedRecipeRow[];
  const pending = all.filter((r) => recipeNeedsCategoryMigration(r.category));

  const openai = new OpenAI({ apiKey });
  const results: {
    id: string;
    title: string;
    category: string;
    ok: boolean;
    error?: string;
  }[] = [];

  for (const row of pending) {
    try {
      const category = await categorizeRow(openai, row);
      if (!category) {
        results.push({
          id: row.id,
          title: row.title,
          category: "",
          ok: false,
          error: "Model did not return a valid category.",
        });
        continue;
      }

      const { error: upErr } = await supabase
        .from("saved_recipes")
        .update({ category })
        .eq("id", row.id);

      if (upErr) {
        results.push({
          id: row.id,
          title: row.title,
          category,
          ok: false,
          error: upErr.message,
        });
      } else {
        results.push({
          id: row.id,
          title: row.title,
          category,
          ok: true,
        });
      }
    } catch (e) {
      results.push({
        id: row.id,
        title: row.title,
        category: "",
        ok: false,
        error: e instanceof Error ? e.message : "Unknown error",
      });
    }

    await new Promise((r) => setTimeout(r, 150));
  }

  const updated = results.filter((r) => r.ok).length;
  const failed = results.filter((r) => !r.ok);

  return NextResponse.json({
    message: "Migration finished.",
    totalRows: all.length,
    needingMigration: pending.length,
    updated,
    failedCount: failed.length,
    details: results,
  });
}
