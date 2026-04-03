import { HomeExperienceTabs } from "@/components/home-experience-tabs";
import { HomeHero } from "@/components/home-hero";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function Home() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-app-bg text-app-text">
      <SiteHeader />
      <HomeHero />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pb-10 pt-8 sm:px-6 sm:pb-14 sm:pt-10 lg:px-8">
        <div className="mb-10 text-center sm:mb-12">
          <h1 className="mx-auto max-w-4xl text-balance text-3xl font-light leading-snug tracking-tight text-app-text sm:text-4xl md:text-5xl md:leading-tight">
            Synthesize the greats. Define your{" "}
            <span className="font-normal text-app-accent-muted">signature</span>.
          </h1>
        </div>

        <HomeExperienceTabs />
      </main>
      <SiteFooter />
    </div>
  );
}
