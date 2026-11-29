// Telegram-бот. Работает через webhook: Telegram присылает сообщения на /api/telegram.
// Бот не хранит состояние: язык и выбранная категория передаются в callback_data кнопок.
//
// Сценарий: /start → выбор языка → категория → регион → список исполнителей со ссылками.

import "server-only";
import { Bot, InlineKeyboard } from "grammy";
import { getCategories, getRegions, searchProviders } from "./data";
import { localized, type Locale } from "./types";

const TEXT = {
  ru: {
    hello: "Здравствуйте! Здесь можно найти бригаду, мастера, спецтехнику или материалы с доставкой.\n\nЧто вам нужно?",
    region: "В каком регионе?",
    anyRegion: "Все регионы",
    found: "Нашли исполнителей:",
    none: "Пока никого не нашли. Оставьте заявку, и мы подберём исполнителя.",
    request: "📝 Оставить заявку",
    site: "🌐 Открыть сайт",
    again: "🔎 Новый поиск",
    from: "от",
    som: "сом",
  },
  ky: {
    hello: "Саламатсызбы! Бул жерден бригада, уста, атайын техника же жеткирүү менен материалдарды таба аласыз.\n\nСизге эмне керек?",
    region: "Кайсы аймакта?",
    anyRegion: "Бардык аймактар",
    found: "Аткаруучулар табылды:",
    none: "Азырынча эч ким табылган жок. Өтүнмө калтырыңыз, биз аткаруучу табабыз.",
    request: "📝 Өтүнмө калтыруу",
    site: "🌐 Сайтты ачуу",
    again: "🔎 Жаңы издөө",
    from: "",
    som: "сомдон",
  },
} satisfies Record<Locale, Record<string, string>>;

const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const loc = (v: string | undefined): Locale => (v === "ky" ? "ky" : "ru");

async function categoriesKeyboard(locale: Locale) {
  const kb = new InlineKeyboard();
  (await getCategories()).forEach((c, i) => {
    kb.text(`${c.icon} ${localized(c, "name", locale)}`, `c:${locale}:${c.slug}`);
    if (i % 2 === 1) kb.row();
  });
  return kb;
}

let bot: Bot | null = null;

export function getBot(): Bot | null {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;
  if (bot) return bot;
  bot = new Bot(token);

  bot.command("start", (ctx) =>
    ctx.reply("Тилди тандаңыз / Выберите язык", {
      reply_markup: new InlineKeyboard().text("Кыргызча", "l:ky").text("Русский", "l:ru"),
    }),
  );

  // Выбран язык → показать категории.
  bot.callbackQuery(/^l:(\w+)$/, async (ctx) => {
    const locale = loc(ctx.match[1]);
    await ctx.answerCallbackQuery();
    await ctx.reply(TEXT[locale].hello, { reply_markup: await categoriesKeyboard(locale) });
  });

  // Выбрана категория → показать регионы.
  bot.callbackQuery(/^c:(\w+):([\w-]+)$/, async (ctx) => {
    const locale = loc(ctx.match[1]);
    const slug = ctx.match[2];
    const kb = new InlineKeyboard();
    for (const r of await getRegions()) kb.text(localized(r, "name", locale), `r:${locale}:${slug}:${r.slug}`).row();
    kb.text(TEXT[locale].anyRegion, `r:${locale}:${slug}:all`);
    await ctx.answerCallbackQuery();
    await ctx.reply(TEXT[locale].region, { reply_markup: kb });
  });

  // Выбран регион → выдать до 5 исполнителей.
  bot.callbackQuery(/^r:(\w+):([\w-]+):([\w-]+)$/, async (ctx) => {
    const locale = loc(ctx.match[1]);
    const [catSlug, regSlug] = [ctx.match[2], ctx.match[3]];
    const t = TEXT[locale];
    const [cats, regs] = await Promise.all([getCategories(), getRegions()]);
    const list = await searchProviders({
      categoryId: cats.find((c) => c.slug === catSlug)?.id,
      regionId: regs.find((r) => r.slug === regSlug)?.id,
    });
    const params = `category=${catSlug}&region=${regSlug === "all" ? "" : regSlug}`;
    const kb = new InlineKeyboard()
      .url(t.request, `${siteUrl()}/request?${params}`)
      .row()
      .url(t.site, `${siteUrl()}/catalog?${params}`)
      .row()
      .text(t.again, `l:${locale}`);

    await ctx.answerCallbackQuery();
    if (list.length === 0) {
      await ctx.reply(t.none, { reply_markup: kb });
      return;
    }
    const lines = list.slice(0, 5).map((p) => {
      const price = p.price_from
        ? `\n💰 ${t.from} ${p.price_from.toLocaleString("ru-RU")} ${t.som} ${localized(p, "price_unit", locale)}`.replace("  ", " ")
        : "";
      return `${p.verified ? "✅ " : ""}<b>${escape(p.name)}</b>${p.rating ? ` ★${p.rating}` : ""}\n📞 ${p.phone}${price}\n${siteUrl()}/providers/${p.id}`;
    });
    await ctx.reply(`${t.found}\n\n${lines.join("\n\n")}`, {
      parse_mode: "HTML",
      reply_markup: kb,
      link_preview_options: { is_disabled: true },
    });
  });

  return bot;
}

function escape(s: string) {
  return s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
