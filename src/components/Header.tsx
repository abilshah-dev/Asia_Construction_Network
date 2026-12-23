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
        <div className="bg-brand/10 px-4 py-1 text-center text-xs text-brand-text">{t("app.demo")}</div>
      )}
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3 sm:gap-4 sm:px-6">
        <Link href="/" className="mr-auto flex items-center gap-2 font-display text-xl sm:text-2xl font-extrabold leading-none">
          <span className="grid size-8 place-items-center rounded-md bg-brand text-white">A</span>
          <span>{t("app.name")}</span>
        </Link>
        <nav className="flex items-center gap-1.5 text-sm font-medium sm:gap-3 sm:text-base">
          <Link href="/catalog" className="rounded px-1 py-1 max-[359px]:hidden hover:text-brand-text sm:px-2">{t("nav.catalog")}</Link>
          <Link href="/join" className="hidden rounded px-2 py-1 hover:text-brand-text sm:inline">{t("nav.join")}</Link>
          <Link href="/request" className="btn whitespace-nowrap px-2.5 py-2 text-sm sm:px-4 sm:py-2.5 sm:text-base">
            <span className="sm:hidden">{t("nav.requestShort")}</span>
            <span className="max-sm:hidden">{t("nav.request")}</span>
          </Link>
        </nav>
        <LanguageSwitcher current={locale} />
      </div>
    </header>
  );
}
