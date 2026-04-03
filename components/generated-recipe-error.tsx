type Props = {
  message: string;
};

export function GeneratedRecipeError({ message }: Props) {
  return (
    <section
      className="mt-10 w-full rounded-2xl border border-app-border bg-app-surface p-8 sm:p-10"
      role="alert"
      aria-label="Recipe generation error"
    >
      <p className="text-xs font-medium uppercase tracking-[0.25em] text-app-text-muted">
        Could not generate recipe
      </p>
      <p className="mt-3 text-sm leading-relaxed text-app-text sm:text-base">
        {message}
      </p>
    </section>
  );
}
