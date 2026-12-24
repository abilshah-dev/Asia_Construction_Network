// Единая точка доступа к данным. Страницы и бот ходят только сюда.
// Если Supabase не настроена (нет переменных окружения), используются демо-данные,
// поэтому проект запускается и показывается без какой-либо регистрации.

import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import * as demo from "./demo-data";
import type { Category, CategoryKind, NewProvider, NewRequest, Provider, Region } from "./types";

export const MARKET = process.env.NEXT_PUBLIC_MARKET ?? "kg";

let client: SupabaseClient | null | undefined;

/**
 * Серверный клиент Supabase. Секретный ключ никогда не уходит в браузер.
 * Новый формат ключа (sb_secret_...) берётся из SUPABASE_SECRET_KEY,
 * старый service_role из SUPABASE_SERVICE_ROLE_KEY оставлен для совместимости.
 */
function db(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  client = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  return client;
}

export function isDemoMode() {
  return db() === null;
}

export async function getRegions(): Promise<Region[]> {
  const s = db();
  if (!s) return demo.regions.filter((r) => r.market_code === MARKET);
  const { data, error } = await s.from("regions").select("*").eq("market_code", MARKET).order("id");
  if (error) throw error;
  return data;
}

export async function getCategories(kind?: CategoryKind): Promise<Category[]> {
  const s = db();
  if (!s) return demo.categories.filter((c) => !kind || c.kind === kind);
  let q = s.from("categories").select("*").order("id");
  if (kind) q = q.eq("kind", kind);
  const { data, error } = await q;
  if (error) throw error;
  return data;
}

type ProviderRow = Omit<Provider, "category_ids" | "region_ids"> & {
  provider_categories: { category_id: number }[];
  provider_regions: { region_id: number }[];
};

const PROVIDER_SELECT = "*, provider_categories(category_id), provider_regions(region_id)";

function fromRow(row: ProviderRow): Provider {
  const { provider_categories, provider_regions, ...rest } = row;
  return {
    ...rest,
    category_ids: provider_categories.map((c) => c.category_id),
    region_ids: provider_regions.map((r) => r.region_id),
  };
}

export const PROVIDERS_PER_PAGE = 24;

/** Только то, что нужно карточке и боту: длинный «Опыт работы» в списках не показываем и не скачиваем. */
const PROVIDER_LIST_SELECT =
  "id, market_code, type, name, description_ru, description_ky, phone, telegram_username, whatsapp, " +
  "experience_years, price_from, price_unit_ru, price_unit_ky, verified, rating, " +
  "provider_categories(category_id), provider_regions(region_id)";

export type ProviderFilter = {
  categoryId?: number;
  regionId?: number;
  verifiedOnly?: boolean;
  page?: number;
  perPage?: number;
};
/** page — страница, которую отдали на самом деле; total — сколько исполнителей подошло всего. */
export type ProviderPage = { items: Provider[]; total: number; page: number };

/**
 * Поиск исполнителей, одна страница. Проверенные и с высоким рейтингом выше.
 * Отбор, сортировка и деление на страницы идут в базе: Supabase отдаёт не больше 1000 строк за запрос,
 * поэтому скачать всех и отфильтровать здесь нельзя, часть исполнителей молча пропадёт.
 * Если такой страницы нет, возвращается первая.
 */
export async function searchProviders(filter: ProviderFilter = {}): Promise<ProviderPage> {
  const { categoryId, regionId, verifiedOnly, page = 1, perPage = PROVIDERS_PER_PAGE } = filter;
  const from = (page - 1) * perPage;
  const s = db();
  if (!s) {
    const list = demo.providers
      .filter((p) => p.market_code === MARKET)
      .filter((p) => !categoryId || p.category_ids.includes(categoryId))
      .filter((p) => !regionId || p.region_ids.includes(regionId))
      .filter((p) => !verifiedOnly || p.verified)
      .sort((a, b) => Number(b.verified) - Number(a.verified) || (b.rating ?? 0) - (a.rating ?? 0));
    if (page > 1 && from >= list.length) return searchProviders({ ...filter, page: 1 });
    return { items: list.slice(from, from + perPage), total: list.length, page };
  }

  // Фильтр идёт через отдельные связи by_category и by_region: если фильтровать сами provider_categories,
  // в карточке останется только искомая категория вместо всех.
  let select = PROVIDER_LIST_SELECT;
  if (categoryId) select += ", by_category:provider_categories!inner(category_id)";
  if (regionId) select += ", by_region:provider_regions!inner(region_id)";
  let q = s.from("providers").select(select, { count: "exact" }).eq("market_code", MARKET).eq("status", "published");
  if (categoryId) q = q.eq("by_category.category_id", categoryId);
  if (regionId) q = q.eq("by_region.region_id", regionId);
  if (verifiedOnly) q = q.eq("verified", true);
  const { data, error, count, status } = await q
    .order("verified", { ascending: false })
    .order("rating", { ascending: false, nullsFirst: false })
    .order("id") // при равном рейтинге порядок постоянный, иначе карточки повторялись бы на разных страницах
    .range(from, from + perPage - 1);
  // 416: запрошена страница дальше последней. Смотрим на статус: код ошибки в теле ответа приходит не всегда.
  if (status === 416 && page > 1) return searchProviders({ ...filter, page: 1 });
  if (error) throw error;
  return { items: (data as unknown as ProviderRow[]).map(fromRow), total: count ?? 0, page };
}

/** Сколько опубликованных исполнителей в каждом регионе: id региона → число. Считает база, анкеты не скачиваются. */
export async function countProvidersByRegion(regions: Region[]): Promise<Map<number, number>> {
  const s = db();
  const counts = await Promise.all(
    regions.map(async (r): Promise<[number, number]> => {
      if (!s) {
        return [r.id, demo.providers.filter((p) => p.market_code === MARKET && p.region_ids.includes(r.id)).length];
      }
      const { count, error } = await s
        .from("providers")
        .select("id, provider_regions!inner(region_id)", { count: "exact", head: true })
        .eq("market_code", MARKET)
        .eq("status", "published")
        .eq("provider_regions.region_id", r.id);
      if (error) throw error;
      return [r.id, count ?? 0];
    }),
  );
  return new Map(counts);
}

export async function getProvider(id: string): Promise<Provider | null> {
  const s = db();
  if (!s) return demo.providers.find((p) => p.id === id) ?? null;
  const { data, error } = await s
    .from("providers")
    .select(PROVIDER_SELECT)
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();
  if (error) throw error;
  return data ? fromRow(data as ProviderRow) : null;
}

async function idsBySlug(categorySlug: string, regionSlug: string) {
  const [cats, regs] = await Promise.all([getCategories(), getRegions()]);
  return {
    category_id: cats.find((c) => c.slug === categorySlug)?.id ?? null,
    region_id: regs.find((r) => r.slug === regionSlug)?.id ?? null,
  };
}

/** Заявка заказчика. В демо-режиме только пишется в лог сервера. */
export async function createRequest(input: NewRequest, source: "web" | "telegram" = "web") {
  const s = db();
  if (!s) {
    console.log("[demo] новая заявка", input);
    return;
  }
  const ids = await idsBySlug(input.category_slug, input.region_slug);
  const { error } = await s.from("requests").insert({
    market_code: MARKET,
    ...ids,
    description: input.description,
    contact_name: input.contact_name,
    phone: input.phone,
    source,
  });
  if (error) throw error;
}

const DOCUMENTS_BUCKET = "provider-documents";

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

/**
 * Анкета исполнителя. Попадает в базу со статусом pending и ждёт проверки.
 * Документы кладутся в закрытый бакет Storage, ссылки на них в provider_documents.
 * Если хотя бы один файл не загрузился, анкета удаляется целиком, чтобы повторная отправка не создала дубль.
 */
export async function createProviderApplication(input: NewProvider) {
  const s = db();
  if (!s) {
    console.log("[demo] новая анкета исполнителя", {
      ...input,
      documents: input.documents.map((d) => ({ kind: d.kind, name: d.file.name, size: d.file.size })),
    });
    return;
  }
  const ids = await idsBySlug(input.category_slug, input.region_slug);
  const { data, error } = await s
    .from("providers")
    .insert({
      market_code: MARKET,
      type: input.type,
      name: input.name,
      phone: input.phone,
      telegram_username: input.telegram_username || null,
      description_ru: input.description,
      description_ky: input.description,
      experience_years: input.experience_years,
      experience: input.experience,
      status: "pending",
    })
    .select("id")
    .single();
  if (error) throw error;
  const providerId: string = data.id;

  const uploaded: string[] = [];
  try {
    if (ids.category_id) {
      const r = await s.from("provider_categories").insert({ provider_id: providerId, category_id: ids.category_id });
      if (r.error) throw r.error;
    }
    if (ids.region_id) {
      const r = await s.from("provider_regions").insert({ provider_id: providerId, region_id: ids.region_id });
      if (r.error) throw r.error;
    }
    for (const { kind, file } of input.documents) {
      // Имя файла от пользователя в путь не берём: кириллица и пробелы ломают ключи Storage.
      const path = `${providerId}/${kind}-${crypto.randomUUID()}.${EXT[file.type] ?? "bin"}`;
      const up = await s.storage.from(DOCUMENTS_BUCKET).upload(path, file, { contentType: file.type });
      if (up.error) throw up.error;
      uploaded.push(path);
      const r = await s.from("provider_documents").insert({
        market_code: MARKET,
        provider_id: providerId,
        kind,
        storage_path: path,
        file_name: file.name.slice(0, 200),
        mime_type: file.type,
        size_bytes: file.size,
      });
      if (r.error) throw r.error;
    }
  } catch (e) {
    if (uploaded.length) await s.storage.from(DOCUMENTS_BUCKET).remove(uploaded);
    await s.from("providers").delete().eq("id", providerId);
    throw e;
  }
}
