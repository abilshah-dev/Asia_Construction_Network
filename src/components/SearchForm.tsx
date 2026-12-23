import { CategoryOptions } from "@/components/CategoryOptions";
import { getLocale, getTranslations } from "next-intl/server";
import { localized, type Category, type Region } from "@/lib/types";

/** Обычная GET-форма: работает даже без JavaScript. */
export async function SearchForm(props: {
  categories: Category[];
  regions: Region[];
  category?: string;
  region?: string;
}) {
  const t = await getTranslations("home");
  const locale = (await getLocale()) as "ru" | "ky";
  return (
    <form action="/catalog" className="grid gap-4 sm:grid-cols-[2fr_1.4fr_auto]">
      <label className="grid gap-1 text-sm">
        <span className="font-medium">{t("what")}</span>
        <select name="category" defaultValue={props.category ?? ""} className="field">
          <option value="">{t("any")}</option>
          <CategoryOptions categories={props.categories} />
        </select>
      </label>
      <label className="grid gap-1 text-sm">
        <span className="font-medium">{t("where")}</span>
        <select name="region" defaultValue={props.region ?? ""} className="field">
          <option value="">{t("anyRegion")}</option>
          {props.regions.map((r) => (
            <option key={r.id} value={r.slug}>
              {localized(r, "name", locale)}
            </option>
          ))}
        </select>
      </label>
      <button className="btn h-12 self-end px-8 text-lg">{t("search")}</button>
    </form>
  );
}
