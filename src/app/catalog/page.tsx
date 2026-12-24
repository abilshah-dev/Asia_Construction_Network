import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ProviderCard } from "@/components/ProviderCard";
import { SearchForm } from "@/components/SearchForm";
import { getCategories, getRegions, PROVIDERS_PER_PAGE, searchProviders } from "@/lib/data";
import { localized } from "@/lib/types";

export async function generateMetadata() {
  return { title: (await getTranslations("catalog"))("title") };
}

export default async function CatalogPage({ searchParams }: PageProps<"/catalog">) {
  const params = await searchParams;
  const category = typeof params.category === "string" ? params.category : undefined;
  const region = typeof params.region === "string" ? params.region : undefined;
  // Номер страницы из адреса: всё, что не похоже на число от 1, считаем первой страницей.
  const requested = typeof params.page === "string" && /^[1-9]\d{0,5}$/.test(params.page) ? Number(params.page) : 1;

  const t = await getTranslations("catalog");
  const [categories, regions] = await Promise.all([getCategories(), getRegions()]);
  const locale = (await getLocale()) as "ru" | "ky";
  const selected = categories.find((c) => c.slug === category);
  const { items: providers, total, page } = await searchProviders({
    categoryId: selected?.id,
    regionId: regions.find((r) => r.slug === region)?.id,
    page: requested,
  });
  const pages = Math.ceil(total / PROVIDERS_PER_PAGE);
  const pageHref = (n: number) => {
    const query = new URLSearchParams();
    if (category) query.set("category", category);
    if (region) query.set("region", region);
    if (n > 1) query.set("page", String(n));
    return query.size ? `/catalog?${query}` : "/catalog";
  };

  return (
    <div className="page grid gap-6 py-8 sm:py-12">
      <h1 className="title">{selected ? localized(selected, "name", locale) : t("title")}</h1>
      <div className="card">
        <SearchForm categories={categories} regions={regions} category={category} region={region} />
      </div>
      <p className="text-muted">{t("found", { count: total })}</p>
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
      {pages > 1 && (
        <nav aria-label={t("pages")} className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {page > 1 && <Link href={pageHref(page - 1)} rel="prev" className="btn-ghost">{t("prev")}</Link>}
          <span className="text-muted">{t("pageOf", { page, pages })}</span>
          {page < pages && <Link href={pageHref(page + 1)} rel="next" className="btn-ghost">{t("next")}</Link>}
        </nav>
      )}
    </div>
  );
}
