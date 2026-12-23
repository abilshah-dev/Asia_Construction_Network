import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ProviderCard } from "@/components/ProviderCard";
import { SearchForm } from "@/components/SearchForm";
import { getCategories, getRegions, searchProviders } from "@/lib/data";
import { localized } from "@/lib/types";

export async function generateMetadata() {
  return { title: (await getTranslations("catalog"))("title") };
}

export default async function CatalogPage({ searchParams }: PageProps<"/catalog">) {
  const params = await searchParams;
  const category = typeof params.category === "string" ? params.category : undefined;
  const region = typeof params.region === "string" ? params.region : undefined;

  const t = await getTranslations("catalog");
  const [categories, regions] = await Promise.all([getCategories(), getRegions()]);
  const locale = (await getLocale()) as "ru" | "ky";
  const selected = categories.find((c) => c.slug === category);
  const providers = await searchProviders({
    categoryId: selected?.id,
    regionId: regions.find((r) => r.slug === region)?.id,
  });

  return (
    <div className="page grid gap-6 py-8 sm:py-12">
      <h1 className="title">{selected ? localized(selected, "name", locale) : t("title")}</h1>
      <div className="card">
        <SearchForm categories={categories} regions={regions} category={category} region={region} />
      </div>
      <p className="text-muted">{t("found", { count: providers.length })}</p>
      {providers.length === 0 ? (
        <div className="card grid gap-5 py-12 text-center text-lg">
          <p>{t("empty")}</p>
          <Link href={`/request?category=${category ?? ""}&region=${region ?? ""}`} className="btn justify-self-center">
            {(await getTranslations("nav"))("request")}
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {providers.map((p) => (
            <ProviderCard key={p.id} provider={p} categories={categories} regions={regions} />
          ))}
        </div>
      )}
    </div>
  );
}
