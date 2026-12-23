import { getLocale, getTranslations } from "next-intl/server";
import { ActionForm, Field } from "@/components/ActionForm";
import { ProviderTypeFields } from "@/components/ProviderTypeFields";
import { submitProvider } from "@/lib/actions";
import { getCategories, getRegions } from "@/lib/data";
import { localized } from "@/lib/types";

export async function generateMetadata() {
  return { title: (await getTranslations("form"))("joinTitle") };
}

export default async function JoinPage() {
  const t = await getTranslations();
  const locale = (await getLocale()) as "ru" | "ky";
  const [categories, regions] = await Promise.all([getCategories(), getRegions()]);
  const categoryOptions = categories.map((c) => ({
    slug: c.slug,
    kind: c.kind,
    label: localized(c, "name", locale),
  }));

  return (
    <div className="page grid max-w-2xl gap-6 py-8 sm:py-14">
      <div className="grid gap-3">
        <h1 className="title">{t("form.joinTitle")}</h1>
        <p className="text-lg text-muted">{t("form.joinText")}</p>
      </div>
      <ActionForm action={submitProvider} doneText={t("form.joinDone")}>
        <Field label={`${t("form.name")} *`}>
          <input name="name" required className="field" />
        </Field>
        <ProviderTypeFields categories={categoryOptions} />
        <Field label={t("form.region")}>
          <select name="region" className="field">
            {regions.map((r) => (
              <option key={r.id} value={r.slug}>{localized(r, "name", locale)}</option>
            ))}
          </select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={`${t("form.phone")} *`}>
            <input name="phone" type="tel" required placeholder="+996" className="field" />
          </Field>
          <Field label={t("form.telegram")}>
            <input name="telegram" placeholder="@username" className="field" />
          </Field>
        </div>
        <Field label={t("form.about")}>
          <textarea name="about" rows={3} className="field" />
        </Field>
        <fieldset className="grid min-w-0 gap-3 rounded-lg border border-border p-4">
          <legend className="px-1 text-sm font-medium">{t("form.experienceTitle")}</legend>
          <Field label={t("form.experienceYears")}>
            <input name="experience_years" type="number" min={0} max={70} inputMode="numeric" className="field sm:max-w-40" />
          </Field>
          <Field label={t("form.experience")}>
            <textarea name="experience" rows={4} maxLength={3000} placeholder={t("form.experienceHint")} className="field" />
          </Field>
        </fieldset>
      </ActionForm>
    </div>
  );
}
