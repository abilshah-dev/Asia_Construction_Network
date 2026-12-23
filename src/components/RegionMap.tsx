import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { MAP_CITIES, MAP_LAKE, MAP_REGIONS, MAP_VIEWBOX } from "@/lib/kg-map";
import { localized, type Provider, type Region } from "@/lib/types";

/** Карта Кыргызстана: область или город ведёт в каталог с этим регионом. Рядом тот же список ссылками. */
export async function RegionMap({ regions, providers }: { regions: Region[]; providers: Provider[] }) {
  const t = await getTranslations("home");
  const locale = (await getLocale()) as "ru" | "ky";
  const count = (r: Region) => providers.filter((p) => p.region_ids.includes(r.id)).length;
  // На карте место ограничено: «Чуйская» вместо «Чуйская область».
  const short = (r: Region) => localized(r, "name", locale).replace(/ (область|облусу)$/, "");

  return (
    <section className="bg-ink py-14 text-white sm:py-20">
      <div className="page grid gap-x-10 gap-y-6 lg:grid-cols-[1fr_2.1fr] lg:grid-rows-[auto_1fr]">
        <div className="grid content-start gap-3">
          <h2 className="heading">{t("mapTitle")}</h2>
          <p className="text-white/75">{t("mapText")}</p>
        </div>
        <ul className="order-last">
          {regions.map((r) => (
            <li key={r.id} className="border-t border-white/15 last:border-b">
              <Link href={`/catalog?region=${r.slug}`} className="flex items-baseline justify-between gap-3 py-2 hover:text-[#ff9a63]">
                <span>{localized(r, "name", locale)}</span>
                {count(r) > 0 && <span className="shrink-0 text-sm text-white/65">{t("providersCount", { count: count(r) })}</span>}
              </Link>
            </li>
          ))}
        </ul>

        {/* Ссылки на карте повторяют список, поэтому из обхода с клавиатуры и скринридеров она убрана. */}
        <svg viewBox={MAP_VIEWBOX} className="w-full self-center lg:row-span-2" aria-hidden="true">
          {regions.map((r) => {
            const shape = MAP_REGIONS[r.slug];
            if (!shape) return null;
            return (
              <a key={r.id} href={`/catalog?region=${r.slug}`} tabIndex={-1} className="group">
                <path d={shape.d} strokeWidth={2} strokeLinejoin="round" className="fill-[#2c5a6e] stroke-ink transition-colors group-hover:fill-brand" />
              </a>
            );
          })}
          <path d={MAP_LAKE} className="pointer-events-none fill-[#8cc5da]" />
          <g className="pointer-events-none fill-white font-medium max-sm:hidden" textAnchor="middle">
            {regions.map((r) => {
              const shape = MAP_REGIONS[r.slug];
              return shape && (
                <text key={r.id} x={shape.label[0]} y={shape.label[1]} className="text-[19px]">{short(r)}</text>
              );
            })}
          </g>
          {regions.map((r) => {
            const city = MAP_CITIES[r.slug];
            if (!city) return null;
            return (
              <a key={r.id} href={`/catalog?region=${r.slug}`} tabIndex={-1} className="group">
                <circle cx={city[0]} cy={city[1]} r={22} fill="transparent" />
                <circle cx={city[0]} cy={city[1]} r={9} strokeWidth={3} className="fill-[#f2762e] stroke-white" />
                <text x={city[0]} y={city[1] - 18} textAnchor="middle" className="fill-white text-[40px] font-bold sm:text-[23px]">{short(r)}</text>
              </a>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
