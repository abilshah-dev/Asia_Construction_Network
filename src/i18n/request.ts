// Язык интерфейса хранится в cookie "locale" (ru по умолчанию).
// Чтобы добавить язык (kk, uz): положить messages/<код>.json и дописать код в LOCALES.

import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import type { Locale } from "@/lib/types";

export const LOCALES: Locale[] = ["ru", "ky"];
export const DEFAULT_LOCALE: Locale = "ru";

export function toLocale(value: string | undefined): Locale {
  return LOCALES.includes(value as Locale) ? (value as Locale) : DEFAULT_LOCALE;
}

export default getRequestConfig(async () => {
  const locale = toLocale((await cookies()).get("locale")?.value);
  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
