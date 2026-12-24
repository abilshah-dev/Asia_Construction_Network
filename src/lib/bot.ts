// Telegram-бот. Работает через webhook: Telegram присылает сообщения на /api/telegram.
// Бот не хранит состояние: язык и выбранная категория передаются в callback_data кнопок.
//
// Сценарий: /start → выбор языка → раздел (работы, специалисты, техника, аренда, материалы) → категория → регион
// → список исполнителей со ссылками.

import "server-only";
import { Bot, InlineKeyboard } from "grammy";
import { getCategories, getRegions, searchProviders } from "./data";
import { CATEGORY_SECTIONS, localized, type CategoryKind, type Locale } from "./types";

const TEXT = {
  ru: {
    hello: "Здравствуйте! Здесь можно найти бригаду, мастера, специалиста, спецтехнику, аренду или материалы с доставкой.\n\nЧто вам нужно?",
    category: "Выберите категорию:",
    region: "В каком регионе?",
    anyRegion: "Все регионы",
    services: "🧱 Работы",
    specialists: "👷 Специалисты",
    equipment: "🚜 Спецтехника",
    rental: "🪜 Аренда",
    materials: "⛰️ Материалы",
    found: "Нашли исполнителей:",
    none: "Пока никого не нашли. Оставьте заявку, и мы подберём исполнителя.",
    request: "📝 Оставить заявку",
    site: "🌐 Открыть сайт",
    again: "🔎 Новый поиск",
    from: "от",
    som: "сом",
  },
  ky: {
    hello: "Саламатсызбы! Бул жерден бригада, уста, адис, атайын техника, ижара же жеткирүү менен материалдарды таба аласыз.\n\nСизге эмне керек?",
    category: "Категорияны тандаңыз:",
    region: "Кайсы аймакта?",
    anyRegion: "Бардык аймактар",
    services: "🧱 Жумуштар",
    specialists: "👷 Адистер",
    equipment: "🚜 Атайын техника",
    rental: "🪜 Ижара",
    materials: "⛰️ Материалдар",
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

function sectionsKeyboard(locale: Locale) {
  const kb = new InlineKeyboard();
  CATEGORY_SECTIONS.forEach(({ kind, key }, i) => {
    kb.text(TEXT[locale][key], `k:${locale}:${kind}`);
    if (i % 2 === 1) kb.row();
  });
  return kb;
}

async function categoriesKeyboard(locale: Locale, kind: CategoryKind) {
  const kb = new InlineKeyboard();
  (await getCategories(kind)).forEach((c, i) => {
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

  // Выбран язык → показать разделы.
  bot.callbackQuery(/^l:(\w+)$/, async (ctx) => {
    const locale = loc(ctx.match[1]);
    await ctx.answerCallbackQuery();
    await ctx.reply(TEXT[locale].hello, { reply_markup: sectionsKeyboard(locale) });
  });

  // Выбран раздел → показать его категории.
  bot.callbackQuery(/^k:(\w+):(\w+)$/, async (ctx) => {
    const locale = loc(ctx.match[1]);
    const section = CATEGORY_SECTIONS.find((s) => s.kind === ctx.match[2]);
    await ctx.answerCallbackQuery();
    if (!section) return;
    await ctx.reply(TEXT[locale].category, { reply_markup: await categoriesKeyboard(locale, section.kind) });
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
    const { items: list } = await searchProviders({
      categoryId: cats.find((c) => c.slug === catSlug)?.id,
      regionId: regs.find((r) => r.slug === regSlug)?.id,
      perPage: 5,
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
    const lines = list.map((p) => {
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
