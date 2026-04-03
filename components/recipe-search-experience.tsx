"use client";

import { MainSearchBar } from "./main-search-bar";

type Props = {
  onSearch: (query: string) => void | Promise<void>;
  disabled?: boolean;
};

/** Main dish comparison search (Felicity-style multi-approach + Shallot of Choice). */
export function RecipeSearchExperience({ onSearch, disabled }: Props) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col">
      <MainSearchBar onSearch={onSearch} disabled={disabled} />
    </div>
  );
}
