import Link from "next/link";
import { ArrowLeft, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { CategoryIcon } from "@/components/CategoryIcon";
import { Rating, VerifiedMark } from "@/components/ProviderCard";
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

  const cats = categories.filter((c) => provider.category_ids.includes(c.id));

  return (
    <div className="page grid gap-6 py-8 sm:py-12">
      <Link href="/catalog" className="inline-flex items-center gap-1.5 justify-self-start text-muted hover:text-brand-text">
        <ArrowLeft className="size-4" aria-hidden="true" /> {t("provider.back")}
      </Link>

      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <span className="grid size-20 shrink-0 place-items-center rounded-lg bg-ink text-white sm:size-24">
          <CategoryIcon slug={cats[0]?.slug ?? ""} fallback={cats[0]?.icon ?? ""} className="size-10 sm:size-12" />
        </span>
        <div className="grid gap-3">
          <h1 className="title">{provider.name}</h1>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="text-muted">{t(`provider.types.${provider.type}`)}</span>
            {provider.verified && <VerifiedMark label={t("catalog.verified")} />}
            {provider.rating && <Rating value={provider.rating} />}
            {provider.experience_years && <span>{t("catalog.experience", { years: provider.experience_years })}</span>}
          </div>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
        {/* Цена и контакты: на телефоне сразу под именем, на компьютере справа */}
        <aside className="card grid gap-5 lg:order-last">
          <p className="font-display text-3xl font-extrabold leading-tight">
            {provider.price_from
              ? t("catalog.from", { price: provider.price_from.toLocaleString("ru-RU"), unit: localized(provider, "price_unit", locale) })
              : t("catalog.priceOnRequest")}
          </p>
          <div className="grid gap-2">
            <a href={`tel:${phone}`} className="btn"><Phone className="size-5" aria-hidden="true" /> {t("provider.call")}</a>
            {provider.whatsapp && (
              <a href={`https://wa.me/${provider.whatsapp.replace(/\D/g, "")}`} className="btn-ghost">
                <MessageCircle className="size-5" aria-hidden="true" /> {t("provider.whatsapp")}
              </a>
            )}
            {provider.telegram_username && (
              <a href={`https://t.me/${provider.telegram_username}`} className="btn-ghost">
                <Send className="size-5" aria-hidden="true" /> {t("provider.telegram")}
              </a>
            )}
          </div>
        </aside>

        <div className="card grid gap-7 sm:p-7">
          <p className="text-lg leading-relaxed">{localized(provider, "description", locale)}</p>
          {provider.experience && (
            <div className="grid gap-2">
              <h2 className="text-lg font-semibold">{t("provider.experience")}</h2>
              <p className="whitespace-pre-line leading-relaxed">{provider.experience}</p>
            </div>
          )}
          <div className="grid gap-7 border-t border-border pt-6 sm:grid-cols-2">
            <div className="grid content-start gap-3">
              <h2 className="text-lg font-semibold">{t("provider.categories")}</h2>
              <ul className="grid gap-3">
                {cats.map((c) => (
                  <li key={c.id} className="flex items-start gap-3">
                    <span className="shrink-0 text-brand-text"><CategoryIcon slug={c.slug} fallback={c.icon} /></span>
                    {localized(c, "name", locale)}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid content-start gap-3">
              <h2 className="text-lg font-semibold">{t("provider.regions")}</h2>
              <ul className="grid gap-3">
                {regions.filter((r) => provider.region_ids.includes(r.id)).map((r) => (
                  <li key={r.id} className="flex items-start gap-3">
                    <MapPin className="size-6 shrink-0 text-brand-text" strokeWidth={1.75} aria-hidden="true" />
                    {localized(r, "name", locale)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
