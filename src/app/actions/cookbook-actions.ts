"use server";

import OpenAI from "openai";
import type { CookbookIndex, CookbookStandoutRecipe } from "@/lib/cookbookIndexer";
import {
  isRecipeGenre,
  RECIPE_GENRE_JSON_ENUM,
} from "@/lib/recipeCategories";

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

const COOKBOOK_STANDOUTS_JSON_SCHEMA = {
  name: "cookbook_standout_recipes",
  strict: true,
  schema: {
    type: "object",
    properties: {
      standoutRecipes: {
        type: "array",
        description:
          "Five research-backed standout recipes; exactly one isTheStar true.",
        minItems: 5,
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
                "True for exactly ONE recipe—the single most iconic / crowd-defining dish.",
            },
            viralStatus: {
              type: "string",
              description:
                'If Reddit-famous, viral, or TikTok-buzzy per research, say e.g. "Reddit Famous" or "Viral"; else "".',
            },
            calculationSource: {
              type: "string",
              description:
                'Short line, e.g. "Based on 4 reviews from NYT, Reddit, Epicurious, and Amazon user scores."',
            },
          },
          required: [
            "recipeName",
            "significance",
            "meanRating",
            "reviewSummary",
            "category",
            "isTheStar",
            "viralStatus",
            "calculationSource",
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

const CONSENSUS_SYSTEM = `You are a culinary consensus engine backed by LIVE WEB RESEARCH (provided in the user message under "--- TAVILY RESEARCH ---"). You must ground your output in that research—not generic guesses.

Persona: witty British Sunday-supplement columnist (dry humour OK in significance only), but NUMBERS and reviewSummary must follow evidence.

NON-NEGOTIABLE:
1) EXACTLY ONE recipe in the five must have "isTheStar": true—that is the single most iconic / crowd-defining dish for this book or chef according to the research.
2) "reviewSummary" (2–3 sentences): must reflect what the cited sources actually discuss (praise, complaints, hype). If the research is thin for a dish, say so honestly while still summarizing what appears.
3) "meanRating" (1.0–5.0, one decimal): treat as YOUR calculation from explicit ratings, stars, or sentiment in the research (e.g. Amazon averages, NYT verdicts, Reddit enthusiasm). If no numeric scores exist, infer conservatively from tone and SAY SO in calculationSource—do not invent fake star counts.
4) "calculationSource": one concise sentence naming the types of sources and approximate count used for that recipe's rating/summary (e.g. "Based on 3 Reddit threads, 1 Epicurious review, and Amazon listing sentiment.").
5) "viralStatus": use "" unless research clearly shows Reddit fame, viral recipe status, or similar—then use a short label like "Reddit Famous" or "Viral" (or combine briefly if both apply).
6) "category": exactly one of the seven allowed genre strings (see user message).
7) "recipeName": plain dish name only.
8) "significance": 1–2 punchy sentences; may cite Reddit/internet fame when the research supports it.

You MUST respond with a single JSON object only — no commentary before or after the JSON.

IMPORTANT: Return ONLY raw JSON. No markdown or backticks.`;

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

function validateStandouts(raw: unknown): CookbookStandoutRecipe[] | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (!Array.isArray(o.standoutRecipes)) return null;
  if (o.standoutRecipes.length !== 5) return null;
  const out: CookbookStandoutRecipe[] = [];
  for (const item of o.standoutRecipes) {
    if (!item || typeof item !== "object") return null;
    const r = item as Record<string, unknown>;
    const recipeName =
      typeof r.recipeName === "string" ? r.recipeName.trim() : "";
    const significance =
      typeof r.significance === "string" ? r.significance.trim() : "";
    const reviewSummary =
      typeof r.reviewSummary === "string" ? r.reviewSummary.trim() : "";
    const calculationSource =
      typeof r.calculationSource === "string"
        ? r.calculationSource.trim()
        : "";
    const viralStatus =
      typeof r.viralStatus === "string" ? r.viralStatus.trim() : "";
    if (typeof r.isTheStar !== "boolean") return null;
    const isTheStar = r.isTheStar;
    const meanRating =
      typeof r.meanRating === "number" && Number.isFinite(r.meanRating)
        ? r.meanRating
        : typeof r.meanRating === "string"
          ? Number.parseFloat(r.meanRating)
          : NaN;
    const catRaw = typeof r.category === "string" ? r.category.trim() : "";
    if (
      !recipeName ||
      !significance ||
      !reviewSummary ||
      !calculationSource ||
      !isRecipeGenre(catRaw)
    ) {
      return null;
    }
    if (!Number.isFinite(meanRating) || meanRating < 1 || meanRating > 5) {
      return null;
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
    });
  }
  const starCount = out.filter((x) => x.isTheStar).length;
  if (starCount !== 1) return null;
  return out;
}

export async function indexCookbook(query: string): Promise<IndexCookbookResult> {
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

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: {
        type: "json_schema",
        json_schema: COOKBOOK_STANDOUTS_JSON_SCHEMA,
      },
      messages: [
        { role: "system", content: CONSENSUS_SYSTEM },
        {
          role: "user",
          content: `User search query (chef or cookbook): "${q}"

Primary Google Books anchor:
Title: "${bookTitle}"
Author: "${authorLabel}"

--- TAVILY RESEARCH (ground truth for summaries, ratings, viral status, calculationSource) ---
${researchBlock}
--- END TAVILY RESEARCH ---

Return a JSON object whose only top-level field is "standoutRecipes": an array of exactly 5 objects.

Each object must include: recipeName, significance, meanRating (calculated from evidence above where possible), reviewSummary (grounded in the research), category (one of the seven canonical genres), isTheStar (true for exactly ONE recipe—the single most iconic dish), viralStatus ("" or a short label like "Reddit Famous" / "Viral" when supported by research), calculationSource (one sentence citing source types and counts used for that row's rating/summary).

If the research is sparse, still return five plausible top recipes for this book/chef but be honest in reviewSummary and calculationSource about weak evidence.`,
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

    const standoutRecipes = validateStandouts(parsed);
    if (!standoutRecipes) {
      return {
        ok: false,
        error:
          "The model response was invalid (need five recipes, valid genres/ratings, exactly one isTheStar, and non-empty calculationSource per row). Try again.",
      };
    }

    const index: CookbookIndex = {
      bookTitle,
      author: authorLabel,
      coverUrl,
      standoutRecipes,
    };

    return { ok: true, index };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Failed to index the cookbook.";
    return { ok: false, error: message };
  }
}
