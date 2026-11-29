import { getLocale, getTranslations } from "next-intl/server";
import { ActionForm, Field } from "@/components/ActionForm";
import { submitProvider } from "@/lib/actions";
import { getCategories, getRegions } from "@/lib/data";
import { localized } from "@/lib/types";

const TYPES = ["brigade", "specialist", "equipment", "supplier"] as const;

export async function generateMetadata() {
  return { title: (await getTranslations("form"))("joinTitle") };
}

export default async function JoinPage() {
  const t = await getTranslations();
  const locale = (await getLocale()) as "ru" | "ky";
  const [categories, regions] = await Promise.all([getCategories(), getRegions()]);

  return (
    <div className="mx-auto grid max-w-xl gap-4">
      <div>
        <h1 className="text-2xl font-bold">{t("form.joinTitle")}</h1>
        <p className="text-muted">{t("form.joinText")}</p>
      </div>
      <ActionForm action={submitProvider} doneText={t("form.joinDone")}>
        <Field label={t("form.type")}>
          <select name="type" className="field">
            {TYPES.map((type) => (
              <option key={type} value={type}>{t(`provider.types.${type}`)}</option>
            ))}
          </select>
        </Field>
        <Field label={`${t("form.name")} *`}>
          <input name="name" required className="field" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={`${t("form.category")} *`}>
            <select name="category" required className="field">
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.icon} {localized(c, "name", locale)}</option>
              ))}
            </select>
          </Field>
          <Field label={t("form.region")}>
            <select name="region" className="field">
              {regions.map((r) => (
                <option key={r.id} value={r.slug}>{localized(r, "name", locale)}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={`${t("form.phone")} *`}>
            <input name="phone" type="tel" required placeholder="+996" className="field" />
          </Field>
          <Field label={t("form.telegram")}>
            <input name="telegram" placeholder="@username" className="field" />
          </Field>
        </div>
        <Field label={t("form.about")}>
          <textarea name="about" rows={4} className="field" />
        </Field>
      </ActionForm>
    </div>
  );
}
