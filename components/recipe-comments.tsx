"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabaseClient";
import type { RecipeCommentRow } from "@/lib/savedRecipes";

type Props = {
  recipeId: string;
};

export function RecipeComments({ recipeId }: Props) {
  const [comments, setComments] = useState<RecipeCommentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [nickname, setNickname] = useState("");
  const [rating, setRating] = useState("5");
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const supabase = useMemo(
    () => (isSupabaseConfigured() ? createSupabaseClient() : null),
    [],
  );

  const loadComments = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError(null);
    const { data, error } = await supabase
      .from("recipe_comments")
      .select("id, recipe_id, nickname, rating, comment_text, created_at")
      .eq("recipe_id", recipeId)
      .order("created_at", { ascending: false });

    if (error) {
      setLoadError(error.message);
      setComments([]);
    } else {
      setComments(
        (data ?? []).map((row) => ({
          ...row,
          rating: Number(row.rating),
        })) as RecipeCommentRow[],
      );
    }
    setLoading(false);
  }, [recipeId, supabase]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadComments();
    }, 0);
    return () => clearTimeout(id);
  }, [loadComments]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    const nick = nickname.trim();
    const text = commentText.trim();
    const stars = Number(rating);
    if (!nick || !text) {
      setSubmitError("Nickname and comment are required.");
      return;
    }
    if (!Number.isFinite(stars) || stars < 1 || stars > 5) {
      setSubmitError("Rating must be between 1 and 5.");
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    const { error } = await supabase.from("recipe_comments").insert({
      recipe_id: recipeId,
      nickname: nick,
      rating: stars,
      comment_text: text,
    });
    setSubmitting(false);
    if (error) {
      setSubmitError(error.message);
      return;
    }
    setNickname("");
    setCommentText("");
    setRating("5");
    await loadComments();
  }

  if (!supabase) {
    return (
      <section
        className="mt-10 rounded-xl border border-dashed border-app-border bg-app-bg-subtle/30 p-6"
        aria-label="Comments"
      >
        <p className="text-sm text-app-text-muted">
          Comments require Supabase env vars in{" "}
          <code className="rounded bg-app-input-bg px-1 text-xs">.env.local</code>
          .
        </p>
      </section>
    );
  }

  return (
    <section
      className="mt-10 rounded-xl border border-app-border bg-app-surface p-6 sm:p-8"
      aria-label="Recipe comments"
    >
      <h3 className="text-xs font-medium uppercase tracking-[0.25em] text-app-text-muted">
        Comments
      </h3>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`comment-nick-${recipeId}`}
              className="mb-1 block text-xs font-medium text-app-text-muted"
            >
              Nickname
            </label>
            <input
              id={`comment-nick-${recipeId}`}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full rounded-lg border border-app-border bg-app-input-bg px-3 py-2 text-sm text-app-text focus:border-app-accent-muted focus:outline-none focus:ring-2 focus:ring-app-ring/25"
              autoComplete="nickname"
            />
          </div>
          <div>
            <label
              htmlFor={`comment-rating-${recipeId}`}
              className="mb-1 block text-xs font-medium text-app-text-muted"
            >
              Rating (1–5)
            </label>
            <select
              id={`comment-rating-${recipeId}`}
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="w-full rounded-lg border border-app-border bg-app-input-bg px-3 py-2 text-sm text-app-text focus:border-app-accent-muted focus:outline-none focus:ring-2 focus:ring-app-ring/25"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={String(n)}>
                  {n} {n === 1 ? "star" : "stars"}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label
            htmlFor={`comment-text-${recipeId}`}
            className="mb-1 block text-xs font-medium text-app-text-muted"
          >
            Comment
          </label>
          <textarea
            id={`comment-text-${recipeId}`}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            rows={3}
            className="w-full resize-y rounded-lg border border-app-border bg-app-input-bg px-3 py-2 text-sm text-app-text focus:border-app-accent-muted focus:outline-none focus:ring-2 focus:ring-app-ring/25"
          />
        </div>
        {submitError && (
          <p className="text-sm text-app-text">{submitError}</p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="rounded-full border border-app-border bg-app-input-bg px-5 py-2 text-sm font-medium text-app-text transition-colors hover:border-app-border-strong hover:bg-app-bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-ring disabled:opacity-50"
        >
          {submitting ? "Posting…" : "Post comment"}
        </button>
      </form>

      <div className="mt-10 border-t border-app-border pt-8">
        <h4 className="text-xs font-medium uppercase tracking-wider text-app-text-muted">
          What others said
        </h4>
        {loading && (
          <p className="mt-4 text-sm text-app-text-muted">Loading comments…</p>
        )}
        {loadError && (
          <p className="mt-4 text-sm text-app-text">{loadError}</p>
        )}
        {!loading && !loadError && comments.length === 0 && (
          <p className="mt-4 text-sm text-app-text-muted">
            No comments yet. Be the first.
          </p>
        )}
        <ul className="mt-4 space-y-4">
          {comments.map((c) => (
            <li
              key={c.id}
              className="rounded-lg border border-app-border bg-app-bg-subtle/20 p-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium text-app-text">{c.nickname}</span>
                <span className="text-sm text-app-accent-muted">
                  {"★".repeat(Math.min(5, Math.round(c.rating)))}
                  <span className="text-app-text-muted">
                    {"☆".repeat(Math.max(0, 5 - Math.round(c.rating)))}
                  </span>
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-app-text">
                {c.comment_text}
              </p>
              <p className="mt-2 text-xs text-app-text-muted">
                {new Date(c.created_at).toLocaleString()}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
