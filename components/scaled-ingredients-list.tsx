"use client";

import { useMemo, useState } from "react";
import type { RecipeIngredient } from "@/lib/mockData";
import {
  type RecipeScaleFactor,
  scaleRecipeIngredients,
} from "@/lib/scaleIngredients";

const SCALE_OPTIONS: { factor: RecipeScaleFactor; label: string }[] = [
  { factor: 0.5, label: "0.5× (Half)" },
  { factor: 1, label: "1× (Normal)" },
  { factor: 2, label: "2× (Double)" },
];

type Props = {
  ingredients: RecipeIngredient[];
};

export function ScaledIngredientsList({ ingredients }: Props) {
  const [scale, setScale] = useState<RecipeScaleFactor>(1);

  const scaled = useMemo(
    () => scaleRecipeIngredients(ingredients, scale),
    [ingredients, scale],
  );

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h4 className="text-xs font-medium uppercase tracking-[0.2em] text-app-text-muted">
          Ingredients
        </h4>
        <div
          className="inline-flex rounded-full border border-app-border bg-app-input-bg p-1"
          role="group"
          aria-label="Recipe scale"
        >
          {SCALE_OPTIONS.map(({ factor, label }) => {
            const active = scale === factor;
            return (
              <button
                key={factor}
                type="button"
                onClick={() => setScale(factor)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-ring sm:px-4 ${
                  active
                    ? "bg-app-accent text-app-accent-contrast shadow-sm"
                    : "text-app-text-muted hover:text-app-text"
                }`}
                aria-pressed={active}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
      <ul className="space-y-2 border-l-2 border-app-border pl-4">
        {scaled.map((ing, index) => (
          <li
            key={`${index}-${ing.name}`}
            className="text-sm leading-relaxed text-app-text"
          >
            <span className="tabular-nums font-medium text-app-accent-muted">
              {ing.amount}
              {ing.unit}
            </span>
            <span className="text-app-text-muted"> — </span>
            {ing.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
