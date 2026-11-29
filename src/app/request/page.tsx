import { getLocale, getTranslations } from "next-intl/server";
import { ActionForm, Field } from "@/components/ActionForm";
import { submitRequest } from "@/lib/actions";
import { getCategories, getRegions } from "@/lib/data";
import { localized } from "@/lib/types";

export async function generateMetadata() {
  return { title: (await getTranslations("form"))("requestTitle") };
}

export default async function RequestPage({ searchParams }: PageProps<"/request">) {
  const params = await searchParams;
  const t = await getTranslations("form");
  const locale = (await getLocale()) as "ru" | "ky";
  const [categories, regions] = await Promise.all([getCategories(), getRegions()]);

  return (
    <div className="mx-auto grid max-w-xl gap-4">
      <div>
        <h1 className="text-2xl font-bold">{t("requestTitle")}</h1>
        <p className="text-muted">{t("requestText")}</p>
      </div>
      <ActionForm action={submitRequest} doneText={t("requestDone")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("category")}>
            <select name="category" defaultValue={String(params.category ?? "")} className="field">
              <option value="">—</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.icon} {localized(c, "name", locale)}</option>
              ))}
            </select>
          </Field>
          <Field label={t("region")}>
            <select name="region" defaultValue={String(params.region ?? "")} className="field">
              <option value="">—</option>
              {regions.map((r) => (
                <option key={r.id} value={r.slug}>{localized(r, "name", locale)}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label={`${t("description")} *`}>
          <textarea name="description" rows={4} required placeholder={t("descriptionHint")} className="field" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={`${t("name")} *`}>
            <input name="name" required autoComplete="name" className="field" />
          </Field>
          <Field label={`${t("phone")} *`}>
            <input name="phone" type="tel" required autoComplete="tel" placeholder="+996" className="field" />
          </Field>
        </div>
      </ActionForm>
    </div>
  );
}
