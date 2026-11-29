import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { SearchForm } from "@/components/SearchForm";
import { getCategories, getRegions } from "@/lib/data";
import { localized, type CategoryKind } from "@/lib/types";

const SECTIONS: { kind: CategoryKind; key: "services" | "equipment" | "materials" }[] = [
  { kind: "service", key: "services" },
  { kind: "equipment", key: "equipment" },
  { kind: "material", key: "materials" },
];

export default async function HomePage() {
  const t = await getTranslations("home");
  const locale = (await getLocale()) as "ru" | "ky";
  const [categories, regions] = await Promise.all([getCategories(), getRegions()]);

  return (
    <div className="grid gap-10">
      <section className="grid gap-5">
        <div className="grid gap-2">
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{t("title")}</h1>
          <p className="text-muted">{t("subtitle")}</p>
        </div>
        <div className="card">
          <SearchForm categories={categories} regions={regions} />
        </div>
      </section>

      {SECTIONS.map(({ kind, key }) => (
        <section key={kind} className="grid gap-3">
          <h2 className="text-xl font-semibold">{t(key)}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {categories
              .filter((c) => c.kind === kind)
              .map((c) => (
                <Link key={c.id} href={`/catalog?category=${c.slug}`} className="card flex min-w-0 items-center gap-3 p-4 transition hover:border-brand">
                  <span className="text-2xl">{c.icon}</span>
                  <span className="min-w-0 hyphens-auto break-words text-sm font-medium leading-tight">{localized(c, "name", locale)}</span>
                </Link>
              ))}
          </div>
        </section>
      ))}

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="card grid gap-3 border-brand/40 bg-brand/5">
          <h2 className="text-lg font-semibold">{t("ctaTitle")}</h2>
          <p className="text-sm text-muted">{t("ctaText")}</p>
          <Link href="/request" className="btn justify-self-start">{(await getTranslations("nav"))("request")}</Link>
        </div>
        <div className="card grid gap-3">
          <h2 className="text-lg font-semibold">{t("joinTitle")}</h2>
          <p className="text-sm text-muted">{t("joinText")}</p>
          <Link href="/join" className="btn-ghost justify-self-start">{(await getTranslations("nav"))("join")}</Link>
        </div>
      </section>
    </div>
  );
}
