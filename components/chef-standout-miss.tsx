type Props = {
  query: string;
};

export function ChefStandoutMiss({ query }: Props) {
  return (
    <section
      className="mt-10 w-full rounded-2xl border border-dashed border-app-border bg-app-surface/60 p-8 text-center sm:p-10"
      aria-live="polite"
    >
      <p className="text-xs font-medium uppercase tracking-[0.25em] text-app-text-muted">
        Chef / cookbook search
      </p>
      <h2 className="mt-3 text-xl font-light text-app-text sm:text-2xl">
        No standout match yet
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-app-text-muted">
        We couldn’t map{" "}
        <span className="font-medium text-app-text">&ldquo;{query}&rdquo;</span>{" "}
        to a known star recipe. Try{" "}
        <span className="whitespace-nowrap font-medium text-app-accent-muted">
          Mezcla
        </span>{" "}
        or{" "}
        <span className="whitespace-nowrap font-medium text-app-accent-muted">
          Ixta Belfrage
        </span>{" "}
        for a demo.
      </p>
    </section>
  );
}
