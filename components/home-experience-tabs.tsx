"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { generateRecipeFromQuery } from "@/actions/recipe-actions";
import type { DishComparison } from "@/lib/dishComparison";
import { CookbookIndexer } from "./cookbook-indexer";
import { GeneratedRecipeError } from "./generated-recipe-error";
import { GeneratedRecipeResult } from "./generated-recipe-result";
import { RecipeSearchExperience } from "./recipe-search-experience";
import { SearchResultsEmpty } from "./search-results-empty";
import { SearchResultsLoading } from "./search-results-loading";

type TabId = "compare" | "index";
type MainPhase = "idle" | "loading" | "ready";

export function HomeExperienceTabs() {
  const [tab, setTab] = useState<TabId>("compare");
  const [mainPhase, setMainPhase] = useState<MainPhase>("idle");
  const [generatedComparison, setGeneratedComparison] =
    useState<DishComparison | null>(null);
  const [mainError, setMainError] = useState<string | null>(null);
  const mainSearchSeq = useRef(0);

  const runMainSearch = useCallback(async (query: string) => {
    const q = query.trim();
    if (!q) return;

    const seq = ++mainSearchSeq.current;
    setMainPhase("loading");
    setGeneratedComparison(null);
    setMainError(null);

    const result = await generateRecipeFromQuery(q);

    if (seq !== mainSearchSeq.current) return;

    if (result.ok) {
      setGeneratedComparison(result.comparison);
      setMainError(null);
    } else {
      setGeneratedComparison(null);
      setMainError(result.error);
    }
    setMainPhase("ready");
  }, []);

  const triggerCompareFromIndexer = useCallback(
    async (recipeName: string) => {
      setTab("compare");
      await runMainSearch(recipeName);
    },
    [runMainSearch],
  );

  useEffect(() => {
    return () => {
      mainSearchSeq.current += 1;
    };
  }, []);

  const compareBusy = mainPhase === "loading";

  const showEmpty =
    tab === "compare" &&
    mainPhase === "idle" &&
    !generatedComparison &&
    !mainError;

  return (
    <>
      <div className="mb-10">
        <div
          className="flex flex-col gap-1 border-b border-app-border sm:flex-row sm:items-end sm:gap-0"
          role="tablist"
          aria-label="Search mode"
        >
          <button
            type="button"
            role="tab"
            id="tab-compare"
            aria-selected={tab === "compare"}
            aria-controls="panel-compare"
            onClick={() => setTab("compare")}
            className={`relative px-1 pb-3 text-left text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-ring sm:px-4 sm:pb-4 sm:text-base ${
              tab === "compare"
                ? "text-app-text after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:rounded-full after:bg-app-accent"
                : "text-app-text-muted hover:text-app-text"
            }`}
          >
            Compare Approaches
          </button>
          <button
            type="button"
            role="tab"
            id="tab-index"
            aria-selected={tab === "index"}
            aria-controls="panel-index"
            onClick={() => setTab("index")}
            className={`relative px-1 pb-3 text-left text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-ring sm:ml-4 sm:px-4 sm:pb-4 sm:text-base ${
              tab === "index"
                ? "text-app-text after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:rounded-full after:bg-app-accent"
                : "text-app-text-muted hover:text-app-text"
            }`}
          >
            Chef &amp; Book Index
          </button>
        </div>

        <div className="mt-8">
          <div
            id="panel-compare"
            role="tabpanel"
            aria-labelledby="tab-compare"
            hidden={tab !== "compare"}
          >
            <RecipeSearchExperience
              onSearch={runMainSearch}
              disabled={compareBusy}
            />
          </div>
          <div
            id="panel-index"
            role="tabpanel"
            aria-labelledby="tab-index"
            hidden={tab !== "index"}
          >
            <CookbookIndexer
              onCompareApproaches={triggerCompareFromIndexer}
              disabled={compareBusy}
            />
          </div>
        </div>
      </div>

      {mainPhase === "loading" && <SearchResultsLoading />}
      {mainPhase === "ready" && generatedComparison && (
        <GeneratedRecipeResult comparison={generatedComparison} />
      )}
      {mainPhase === "ready" && mainError && (
        <GeneratedRecipeError message={mainError} />
      )}

      {showEmpty && <SearchResultsEmpty />}
    </>
  );
}
