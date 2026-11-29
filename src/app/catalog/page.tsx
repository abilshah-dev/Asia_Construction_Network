import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ProviderCard } from "@/components/ProviderCard";
import { SearchForm } from "@/components/SearchForm";
import { getCategories, getRegions, searchProviders } from "@/lib/data";

export async function generateMetadata() {
  return { title: (await getTranslations("catalog"))("title") };
}

export default async function CatalogPage({ searchParams }: PageProps<"/catalog">) {
  const params = await searchParams;
  const category = typeof params.category === "string" ? params.category : undefined;
  const region = typeof params.region === "string" ? params.region : undefined;

  const t = await getTranslations("catalog");
  const [categories, regions] = await Promise.all([getCategories(), getRegions()]);
  const providers = await searchProviders({
    categoryId: categories.find((c) => c.slug === category)?.id,
    regionId: regions.find((r) => r.slug === region)?.id,
  });

  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <div className="card">
        <SearchForm categories={categories} regions={regions} category={category} region={region} />
      </div>
      <p className="text-sm text-muted">{t("found", { count: providers.length })}</p>
      {providers.length === 0 ? (
        <div className="card grid gap-3 text-center">
          <p>{t("empty")}</p>
          <Link href={`/request?category=${category ?? ""}&region=${region ?? ""}`} className="btn justify-self-center">
            {(await getTranslations("nav"))("request")}
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {providers.map((p) => (
            <ProviderCard key={p.id} provider={p} categories={categories} />
          ))}
        </div>
      )}
    </div>
  );
}
