import Image from "next/image";

export function HomeHero() {
  return (
    <section
      className="relative isolate w-full min-h-80 h-[40vh] max-h-[36rem]"
      aria-label="Welcome"
    >
      <Image
        src="/logo.jpeg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="bbq-hero-image object-cover object-top"
        aria-hidden
      />
      {/* Darken for legibility; BBQ mode adds ember flicker via globals */}
      <div
        className="home-hero-overlay absolute inset-0 bg-gradient-to-b from-black/45 via-black/40 to-app-bg"
        aria-hidden
      />
      <div className="relative flex h-full flex-col items-center justify-center px-6 py-12 text-center sm:px-10">
        <h1 className="max-w-4xl text-balance font-hero-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl md:text-5xl md:leading-tight">
          Discover, Compare, Perfect.
        </h1>
        <p className="mt-4 max-w-2xl text-pretty text-base font-bold text-stone-200 sm:text-lg md:text-xl">
          Your Ultimate Culinary Research Companion.
        </p>
      </div>
    </section>
  );
}
