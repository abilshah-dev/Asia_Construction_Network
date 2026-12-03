import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { isDemoMode } from "@/lib/data";
import { LanguageSwitcher } from "./LanguageSwitcher";

export async function Header() {
  const t = await getTranslations();
  const locale = await getLocale();
  return (
    <header className="border-b border-border bg-surface">
      {isDemoMode() && (
        <div className="bg-brand/10 px-4 py-1 text-center text-xs text-brand-dark">{t("app.demo")}</div>
      )}
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
        <Link href="/" className="mr-auto flex items-center gap-2 font-bold">
          <span className="grid size-8 place-items-center rounded-lg bg-brand text-white">A</span>
          <span className="hidden sm:inline">{t("app.name")}</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm sm:gap-3">
          <Link href="/catalog" className="rounded px-1.5 py-1 hover:text-brand sm:px-2">{t("nav.catalog")}</Link>
          <Link href="/join" className="hidden rounded px-2 py-1 hover:text-brand sm:inline">{t("nav.join")}</Link>
          <Link href="/request" className="btn whitespace-nowrap px-2.5 py-1.5 text-xs sm:px-3 sm:text-sm">{t("nav.request")}</Link>
        </nav>
        <LanguageSwitcher current={locale} />
      </div>
    </header>
  );
}
