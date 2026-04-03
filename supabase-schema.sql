-- Recipe app — run in Supabase SQL Editor (or via migration tooling)

-- saved_recipes
CREATE TABLE IF NOT EXISTS public.saved_recipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  chef TEXT NOT NULL,
  source TEXT NOT NULL,
  ingredients_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  instructions_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  category TEXT NOT NULL DEFAULT '',
  recipe_kind TEXT NOT NULL DEFAULT 'comparison',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- recipe_comments
CREATE TABLE IF NOT EXISTS public.recipe_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id UUID NOT NULL REFERENCES public.saved_recipes (id) ON DELETE CASCADE,
  nickname TEXT NOT NULL,
  rating NUMERIC NOT NULL,
  comment_text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS recipe_comments_recipe_id_idx
  ON public.recipe_comments (recipe_id);

CREATE INDEX IF NOT EXISTS saved_recipes_created_at_idx
  ON public.saved_recipes (created_at DESC);

-- Row Level Security (required for anon key from the browser)
ALTER TABLE public.saved_recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipe_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "saved_recipes_select_all"
  ON public.saved_recipes FOR SELECT
  USING (true);

CREATE POLICY "saved_recipes_insert_all"
  ON public.saved_recipes FOR INSERT
  WITH CHECK (true);

CREATE POLICY "saved_recipes_update_all"
  ON public.saved_recipes FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "recipe_comments_select_all"
  ON public.recipe_comments FOR SELECT
  USING (true);

CREATE POLICY "recipe_comments_insert_all"
  ON public.recipe_comments FOR INSERT
  WITH CHECK (true);

-- Add recipe_kind on existing databases (no-op if already present)
ALTER TABLE public.saved_recipes
  ADD COLUMN IF NOT EXISTS recipe_kind TEXT NOT NULL DEFAULT 'comparison';
