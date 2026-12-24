import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { CategoryIcon } from "@/components/CategoryIcon";
import { HeroScene } from "@/components/HeroScene";
import { ProviderCard } from "@/components/ProviderCard";
import { RegionMap } from "@/components/RegionMap";
import { SearchForm } from "@/components/SearchForm";
import { countProvidersByRegion, getCategories, getRegions, searchProviders } from "@/lib/data";
import { CATEGORY_SECTIONS, localized } from "@/lib/types";

export default async function HomePage() {
  const t = await getTranslations("home");
  const nav = await getTranslations("nav");
  const locale = (await getLocale()) as "ru" | "ky";
  const [categories, regions, { items: featured }] = await Promise.all([
    getCategories(),
    getRegions(),
    searchProviders({ verifiedOnly: true, perPage: 3 }),
  ]);
  const regionCounts = await countProvidersByRegion(regions);

  return (
    <>
      <section className="relative overflow-hidden bg-[var(--sky)] lg:min-h-[35vw]">
        <HeroScene className="absolute bottom-0 left-0 h-72 w-full max-w-none lg:h-full lg:w-[calc(100%+10rem)] xl:w-full" />
        <div className="page relative pb-72 pt-9 sm:pt-14 lg:pb-64 lg:pt-16">
          <div className="grid max-w-xl gap-4 lg:max-w-md xl:max-w-xl">
            <h1 className="font-display text-[2.6rem] font-extrabold leading-none text-balance sm:text-5xl xl:text-6xl">{t("title")}</h1>
            <p className="max-w-md text-lg leading-snug">{t("subtitle")}</p>
          </div>
        </div>
      </section>

      <div className="page relative -mt-8 sm:-mt-10">
        <div className="card shadow-[0_12px_32px_-12px_rgb(18_48_63/0.35)] sm:p-6">
          <SearchForm categories={categories} regions={regions} />
        </div>
      </div>

      <div className="page py-12 sm:py-16">
        {CATEGORY_SECTIONS.map(({ kind, key }) => {
          const items = categories.filter((c) => c.kind === kind);
          if (items.length === 0) return null;
          return (
            <section key={kind} className="grid gap-4 border-t border-border py-7 first:border-t-0 lg:grid-cols-[13rem_1fr] lg:gap-8">
              <h2 className="font-display text-3xl font-extrabold leading-none">{t(key)}</h2>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-5 sm:gap-y-1 lg:grid-cols-3">
                {items.map((c) => (
                  <li key={c.id} className="min-w-0">
                    <Link href={`/catalog?category=${c.slug}`} className="group flex flex-col gap-2 rounded-md sm:flex-row sm:items-center sm:gap-3 sm:py-1.5 sm:pr-2">
                      <span className="grid size-12 shrink-0 place-items-center rounded-md bg-tint text-brand-text transition-colors group-hover:bg-brand group-hover:text-white">
                        <CategoryIcon slug={c.slug} fallback={c.icon} />
                      </span>
                      <span className="min-w-0 max-w-full font-medium leading-tight break-words hyphens-auto group-hover:text-brand-text">{localized(c, "name", locale)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <RegionMap regions={regions} counts={regionCounts} />

      {featured.length > 0 && (
        <section className="page grid gap-6 pt-14 sm:pt-20">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="heading">{t("featuredTitle")}</h2>
            <Link href="/catalog" className="inline-flex items-center gap-1.5 font-semibold text-brand-text hover:underline">
              {t("featuredAll")} <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <ProviderCard key={p.id} provider={p} categories={categories} />
            ))}
          </div>
        </section>
      )}

      <section className="page grid gap-4 py-14 sm:py-20 lg:grid-cols-[1.6fr_1fr]">
        <div className="grid content-between gap-8 rounded-lg bg-brand p-6 text-white sm:p-9">
          <div className="grid gap-3">
            <h2 className="heading">{t("ctaTitle")}</h2>
            <p className="max-w-md text-lg leading-snug">{t("ctaText")}</p>
          </div>
          <Link href="/request" className="inline-flex justify-self-start rounded-md bg-white px-6 py-3.5 font-semibold text-[#a93703] transition-colors hover:bg-[#ffe9dd]">
            {nav("request")}
          </Link>
        </div>
        <div className="grid content-between gap-8 rounded-lg bg-tint p-6 sm:p-9">
          <div className="grid gap-3">
            <h2 className="font-display text-2xl font-extrabold leading-tight text-balance sm:text-3xl">{t("joinTitle")}</h2>
            <p>{t("joinText")}</p>
          </div>
          <Link href="/join" className="btn-ghost justify-self-start">{nav("join")}</Link>
        </div>
      </section>
    </>
  );
}
