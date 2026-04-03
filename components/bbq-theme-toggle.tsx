"use client";

import { useAppTheme } from "./theme-provider";

export function BbqThemeToggle() {
  const { theme, toggleTheme } = useAppTheme();
  const isBbq = theme === "bbq";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="group flex items-center gap-2 rounded-full border border-transparent px-2 py-1.5 text-app-text-muted transition-colors hover:border-app-border hover:bg-app-bg-subtle hover:text-app-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-ring"
      title={
        isBbq
          ? "Switch to kitchen (default) theme"
          : "Switch to Caribbean BBQ theme"
      }
      aria-pressed={isBbq}
      aria-label={
        isBbq
          ? "Caribbean BBQ theme active. Click for Michelin kitchen theme."
          : "Michelin kitchen theme. Click for Caribbean BBQ theme."
      }
    >
      <span
        className="text-base leading-none transition-transform group-hover:scale-110"
        aria-hidden
      >
        🌶️
      </span>
      <span className="hidden text-[10px] uppercase tracking-widest sm:inline">
        {isBbq ? "BBQ" : "Kitchen"}
      </span>
    </button>
  );
}
