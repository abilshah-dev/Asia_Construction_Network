import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { getCategories, getProvider, getRegions } from "@/lib/data";
import { localized } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/providers/[id]">) {
  const provider = await getProvider((await params).id);
  return { title: provider?.name };
}

export default async function ProviderPage({ params }: PageProps<"/providers/[id]">) {
  const provider = await getProvider((await params).id);
  if (!provider) notFound();

  const t = await getTranslations();
  const locale = (await getLocale()) as "ru" | "ky";
  const [categories, regions] = await Promise.all([getCategories(), getRegions()]);
  const phone = provider.phone.replace(/[^\d+]/g, "");

  return (
    <div className="grid gap-6">
      <Link href="/catalog" className="text-sm text-muted hover:text-brand">← {t("provider.back")}</Link>
      <div className="card grid gap-4">
        <div>
          <div className="text-xs uppercase tracking-wide text-muted">{t(`provider.types.${provider.type}`)}</div>
          <h1 className="text-2xl font-bold">{provider.name}</h1>
          <div className="mt-2 flex flex-wrap gap-3 text-sm">
            {provider.verified && <span className="font-medium text-green-700 dark:text-green-400">✓ {t("catalog.verified")}</span>}
            {provider.rating && <span>★ {provider.rating}</span>}
            {provider.experience_years && <span>{t("catalog.experience", { years: provider.experience_years })}</span>}
          </div>
        </div>
        <p>{localized(provider, "description", locale)}</p>
        {provider.experience && (
          <div>
            <h2 className="mb-1 font-semibold">{t("provider.experience")}</h2>
            <p className="whitespace-pre-line text-sm">{provider.experience}</p>
          </div>
        )}
        <p className="text-lg font-semibold">
          {provider.price_from
            ? t("catalog.from", { price: provider.price_from.toLocaleString("ru-RU"), unit: localized(provider, "price_unit", locale) })
            : t("catalog.priceOnRequest")}
        </p>
        <div className="flex flex-wrap gap-2">
          <a href={`tel:${phone}`} className="btn">📞 {t("provider.call")}</a>
          {provider.whatsapp && (
            <a href={`https://wa.me/${provider.whatsapp.replace(/\D/g, "")}`} className="btn-ghost">{t("provider.whatsapp")}</a>
          )}
          {provider.telegram_username && (
            <a href={`https://t.me/${provider.telegram_username}`} className="btn-ghost">{t("provider.telegram")}</a>
          )}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card">
          <h2 className="mb-2 font-semibold">{t("provider.categories")}</h2>
          <ul className="grid gap-1 text-sm">
            {categories.filter((c) => provider.category_ids.includes(c.id)).map((c) => (
              <li key={c.id}>{c.icon} {localized(c, "name", locale)}</li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h2 className="mb-2 font-semibold">{t("provider.regions")}</h2>
          <ul className="grid gap-1 text-sm">
            {regions.filter((r) => provider.region_ids.includes(r.id)).map((r) => (
              <li key={r.id}>📍 {localized(r, "name", locale)}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
