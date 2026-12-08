// Общие типы данных платформы. Совпадают с таблицами в supabase/migrations.

export type Locale = "ru" | "ky";

/** Рынок = страна запуска. Сейчас только Кыргызстан, позже Казахстан и Узбекистан. */
export type Market = {
  code: string; // "kg", позже "kz", "uz"
  name_ru: string;
  name_ky: string;
  currency: string; // "KGS"
  locales: Locale[];
};

export type Region = {
  id: number;
  market_code: string;
  slug: string;
  name_ru: string;
  name_ky: string;
};

/** Вид каталога: работы (бригады и мастера), специалисты (инженеры), техника, аренда, материалы. */
export type CategoryKind = "service" | "specialist" | "equipment" | "rental" | "material";

/** Разделы каталога в порядке показа и ключ заголовка в messages/*.json (home.*). */
export const CATEGORY_SECTIONS: {
  kind: CategoryKind;
  key: "services" | "specialists" | "equipment" | "rental" | "materials";
}[] = [
  { kind: "service", key: "services" },
  { kind: "specialist", key: "specialists" },
  { kind: "equipment", key: "equipment" },
  { kind: "rental", key: "rental" },
  { kind: "material", key: "materials" },
];

export type Category = {
  id: number;
  slug: string;
  kind: CategoryKind;
  icon: string; // эмодзи, чтобы не тянуть иконки
  name_ru: string;
  name_ky: string;
};

/**
 * Кто исполнитель. "specialist" исторически означает мастера (электрик, сварщик),
 * "engineer" — специалист из раздела «Специалисты» (прораб, геодезист, инженер, сметчик).
 */
export type ProviderType = "brigade" | "specialist" | "engineer" | "equipment" | "rental" | "supplier";

/** Порядок типов в анкете и раздел каталога, категории которого им предлагаются. */
export const PROVIDER_TYPES: { type: ProviderType; kind: CategoryKind }[] = [
  { type: "brigade", kind: "service" },
  { type: "specialist", kind: "service" },
  { type: "engineer", kind: "specialist" },
  { type: "equipment", kind: "equipment" },
  { type: "rental", kind: "rental" },
  { type: "supplier", kind: "material" },
];

/** Виды документов, которые исполнитель прикладывает к анкете. Видны только модератору. */
export type DocumentKind = "certificate" | "diploma" | "tech_passport";
export const DOCUMENT_KINDS: DocumentKind[] = ["certificate", "diploma", "tech_passport"];

/** Ограничения на файлы: запрос к серверу на Vercel не больше 4,5 МБ. */
export const MAX_FILES = 6;
export const MAX_FILES_TOTAL_BYTES = 4 * 1024 * 1024;
export const ALLOWED_FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

export type Provider = {
  id: string;
  market_code: string;
  type: ProviderType;
  name: string;
  description_ru: string;
  description_ky: string;
  phone: string;
  telegram_username: string | null;
  whatsapp: string | null;
  experience_years: number | null;
  /** Опыт работы своими словами: объекты, должности, годы. */
  experience?: string | null;
  price_from: number | null;
  price_unit_ru: string | null;
  price_unit_ky: string | null;
  verified: boolean;
  rating: number | null;
  category_ids: number[];
  region_ids: number[];
};

export type NewRequest = {
  category_slug: string;
  region_slug: string;
  description: string;
  contact_name: string;
  phone: string;
};

export type NewProvider = {
  type: ProviderType;
  name: string;
  phone: string;
  telegram_username: string;
  category_slug: string;
  region_slug: string;
  description: string;
  experience_years: number | null;
  experience: string;
  documents: { kind: DocumentKind; file: File }[];
};

/** Выбрать название на нужном языке из полей name_ru / name_ky. */
export function localized<T extends Record<string, unknown>>(
  item: T,
  field: string,
  locale: Locale,
): string {
  const value = item[`${field}_${locale}`] ?? item[`${field}_ru`];
  return typeof value === "string" ? value : "";
}
