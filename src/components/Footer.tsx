import { getTranslations } from "next-intl/server";

export async function Footer() {
  const t = await getTranslations("footer");
  const bot = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME;
  return (
    <footer className="border-t border-border py-6 text-sm text-muted">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4">
        <span>© {new Date().getFullYear()} {t("company")}</span>
        {bot && (
          <a href={`https://t.me/${bot}`} className="hover:text-brand">
            {t("bot")}: @{bot}
          </a>
        )}
      </div>
    </footer>
  );
}
