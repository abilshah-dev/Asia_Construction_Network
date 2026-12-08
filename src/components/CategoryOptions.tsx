import { getLocale, getTranslations } from "next-intl/server";
import { CATEGORY_SECTIONS, localized, type Category } from "@/lib/types";

/** Варианты для <select> категорий, сгруппированные по разделам: работы, специалисты, техника, материалы. */
export async function CategoryOptions({ categories }: { categories: Category[] }) {
  const t = await getTranslations("home");
  const locale = (await getLocale()) as "ru" | "ky";
  return CATEGORY_SECTIONS.map(({ kind, key }) => {
    const items = categories.filter((c) => c.kind === kind);
    if (items.length === 0) return null;
    return (
      <optgroup key={kind} label={t(key)}>
        {items.map((c) => (
          <option key={c.id} value={c.slug}>
            {c.icon} {localized(c, "name", locale)}
          </option>
        ))}
      </optgroup>
    );
  });
}
