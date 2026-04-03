"use client";

type Props = {
  onSearch: (query: string) => void;
  disabled?: boolean;
};

export function ChefCookbookSearch({ onSearch, disabled }: Props) {
  return (
    <div className="w-full max-w-xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const q = String(new FormData(form).get("chefCookbook") ?? "");
          onSearch(q);
        }}
      >
        <label
          htmlFor="chef-cookbook-search"
          className="mb-2 block text-xs font-medium uppercase tracking-[0.2em] text-app-text-muted"
        >
          Chefs or Cookbooks
        </label>
        <p className="mb-3 text-sm text-app-text-muted">
          Find standout meals by chef or publication.
        </p>
        <div className="relative">
          <input
            id="chef-cookbook-search"
            type="search"
            name="chefCookbook"
            placeholder="Chef name, restaurant, or cookbook..."
            autoComplete="off"
            disabled={disabled}
            className="w-full rounded-xl border border-app-border bg-app-input-bg py-3 pl-4 pr-4 text-sm text-app-text placeholder:text-app-placeholder transition-[border-color,box-shadow] focus:border-app-accent-muted focus:outline-none focus:ring-2 focus:ring-app-ring/25 disabled:cursor-not-allowed disabled:opacity-60"
          />
        </div>
      </form>
    </div>
  );
}
