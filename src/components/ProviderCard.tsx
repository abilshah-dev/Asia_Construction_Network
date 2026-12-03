import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { localized, type Category, type Provider } from "@/lib/types";

export async function ProviderCard({ provider, categories }: { provider: Provider; categories: Category[] }) {
  const t = await getTranslations();
  const locale = (await getLocale()) as "ru" | "ky";
  const cats = categories.filter((c) => provider.category_ids.includes(c.id));
  return (
    <Link href={`/providers/${provider.id}`} className="card flex flex-col gap-2 transition hover:border-brand">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-xs uppercase tracking-wide text-muted">{t(`provider.types.${provider.type}`)}</div>
          <h3 className="text-lg font-semibold leading-tight">{provider.name}</h3>
        </div>
        {provider.rating && <span className="shrink-0 text-sm font-semibold">★ {provider.rating}</span>}
      </div>
      <div className="flex flex-wrap gap-1.5 text-xs">
        {provider.verified && (
          <span className="rounded-full bg-green-600/10 px-2 py-0.5 font-medium text-green-700 dark:text-green-400">
            ✓ {t("catalog.verified")}
          </span>
        )}
        {cats.map((c) => (
          <span key={c.id} className="rounded-full bg-background px-2 py-0.5">
            {c.icon} {localized(c, "name", locale)}
          </span>
        ))}
      </div>
      <p className="line-clamp-2 text-sm text-muted">{localized(provider, "description", locale)}</p>
      <div className="mt-auto pt-1 text-sm font-medium">
        {provider.price_from
          ? t("catalog.from", { price: provider.price_from.toLocaleString("ru-RU"), unit: localized(provider, "price_unit", locale) })
          : t("catalog.priceOnRequest")}
      </div>
    </Link>
  );
}
