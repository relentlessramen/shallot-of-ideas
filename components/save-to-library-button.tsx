"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { createSupabaseClient, isSupabaseConfigured } from "@/lib/supabaseClient";
import type { SavedRecipeInsert } from "@/lib/savedRecipes";

type Props = {
  payload: SavedRecipeInsert;
  className?: string;
  /** Overrides default button label copy */
  labelIdle?: string;
  labelSaving?: string;
  labelSaved?: string;
  /** Full Tailwind set for the button; defaults to the standard pill style */
  buttonClassName?: string;
};

export function SaveToLibraryButton({
  payload,
  className = "",
  labelIdle = "Save to Library",
  labelSaving = "Saving…",
  labelSaved = "Saved to Library",
  buttonClassName,
}: Props) {
  const [status, setStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const supabase = useMemo(
    () => (isSupabaseConfigured() ? createSupabaseClient() : null),
    [],
  );

  async function handleSave() {
    if (!supabase) return;
    setStatus("saving");
    setErrorMessage(null);
    const { error } = await supabase.from("saved_recipes").insert(payload);
    if (error) {
      setErrorMessage(error.message);
      setStatus("error");
      return;
    }
    setStatus("saved");
  }

  const baseBtn =
    "rounded-full border border-app-border bg-app-input-bg px-4 py-2 text-sm font-medium text-app-text transition-colors hover:border-app-border-strong hover:bg-app-bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-ring disabled:cursor-not-allowed disabled:opacity-50";

  const btnClass = buttonClassName ?? baseBtn;

  if (!supabase) {
    return (
      <p
        className={`text-center text-xs text-app-text-muted sm:text-left ${className}`}
      >
        Add{" "}
        <code className="rounded bg-app-bg-subtle px-1 py-0.5 text-[10px]">
          NEXT_PUBLIC_SUPABASE_URL
        </code>{" "}
        and{" "}
        <code className="rounded bg-app-bg-subtle px-1 py-0.5 text-[10px]">
          NEXT_PUBLIC_SUPABASE_ANON_KEY
        </code>{" "}
        to save recipes.
      </p>
    );
  }

  return (
    <div className={`flex flex-col items-center gap-2 sm:items-start ${className}`}>
      <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
        <button
          type="button"
          onClick={handleSave}
          disabled={status === "saving" || status === "saved"}
          className={btnClass}
        >
          {status === "saving"
            ? labelSaving
            : status === "saved"
              ? labelSaved
              : labelIdle}
        </button>
        {status === "saved" && (
          <Link
            href="/library"
            className="text-sm font-medium text-app-accent underline-offset-4 hover:underline"
          >
            View Library
          </Link>
        )}
      </div>
      {status === "error" && errorMessage && (
        <p className="max-w-md rounded-lg border border-app-border-strong bg-app-bg-subtle px-3 py-2 text-center text-xs text-app-text sm:text-left">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
