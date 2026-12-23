import Link from "next/link";
import { BadgeCheck, MapPin, Star } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { localized, type Category, type Provider, type Region } from "@/lib/types";
import { CategoryIcon } from "./CategoryIcon";

export async function ProviderCard({ provider, categories, regions }: { provider: Provider; categories: Category[]; regions?: Region[] }) {
  const t = await getTranslations();
  const locale = (await getLocale()) as "ru" | "ky";
  const cats = categories.filter((c) => provider.category_ids.includes(c.id));
  const places = regions?.filter((r) => provider.region_ids.includes(r.id)).map((r) => localized(r, "name", locale));
  return (
    <Link href={`/providers/${provider.id}`} className="card group flex flex-col gap-4 transition-colors hover:border-brand">
      <div className="flex items-start gap-4">
        <span className="grid size-14 shrink-0 place-items-center rounded-md bg-ink text-white">
          <CategoryIcon slug={cats[0]?.slug ?? ""} fallback={cats[0]?.icon ?? ""} className="size-7" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold leading-tight group-hover:text-brand-text">{provider.name}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
            <span>{t(`provider.types.${provider.type}`)}</span>
            {provider.verified && <VerifiedMark label={t("catalog.verified")} />}
          </div>
        </div>
        {provider.rating && <Rating value={provider.rating} />}
      </div>
      <p className="line-clamp-3 text-sm leading-relaxed text-muted">{localized(provider, "description", locale)}</p>
      <div className="mt-auto grid gap-2 border-t border-border pt-4">
        <div className="font-semibold">
          {provider.price_from
            ? t("catalog.from", { price: provider.price_from.toLocaleString("ru-RU"), unit: localized(provider, "price_unit", locale) })
            : t("catalog.priceOnRequest")}
        </div>
        {places && places.length > 0 && (
          <div className="flex items-start gap-1.5 text-sm text-muted">
            <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {places.join(", ")}
          </div>
        )}
      </div>
    </Link>
  );
}

export function VerifiedMark({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 font-medium text-green-700 dark:text-green-400">
      <BadgeCheck className="size-4" aria-hidden="true" />
      {label}
    </span>
  );
}

export function Rating({ value }: { value: number }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 font-semibold">
      <Star className="size-4 fill-[#f0a020] text-[#f0a020]" aria-hidden="true" />
      {value}
    </span>
  );
}
