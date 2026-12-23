import { getTranslations } from "next-intl/server";

export async function Footer() {
  const t = await getTranslations("footer");
  const bot = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME;
  return (
    <footer className="bg-ink py-8 text-sm text-white/75">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
        <span>© {new Date().getFullYear()} {t("company")}</span>
        {bot && (
          <a href={`https://t.me/${bot}`} className="hover:text-white">
            {t("bot")}: @{bot}
          </a>
        )}
      </div>
    </footer>
  );
}
