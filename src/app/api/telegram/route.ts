// Webhook Telegram-бота. Адрес регистрируется командой из README (setWebhook).
// Telegram подписывает каждый запрос секретом TELEGRAM_WEBHOOK_SECRET, чужие запросы отклоняются.

import { webhookCallback } from "grammy";
import { getBot } from "@/lib/bot";

export async function POST(req: Request) {
  const bot = getBot();
  if (!bot || !process.env.TELEGRAM_WEBHOOK_SECRET) return new Response("Bot is not configured", { status: 503 });
  const handle = webhookCallback(bot, "std/http", {
    secretToken: process.env.TELEGRAM_WEBHOOK_SECRET,
  });
  return handle(req);
}
