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

/** Поиск исполнителей по категории и региону. Проверенные и с высоким рейтингом выше. */
export async function searchProviders(filter: { categoryId?: number; regionId?: number }): Promise<Provider[]> {
  const s = db();
  let list: Provider[];
  if (!s) {
    list = demo.providers.filter((p) => p.market_code === MARKET);
  } else {
    const { data, error } = await s
      .from("providers")
      .select(PROVIDER_SELECT)
      .eq("market_code", MARKET)
      .eq("status", "published");
    if (error) throw error;
    list = (data as ProviderRow[]).map(fromRow);
  }
  return list
    .filter((p) => !filter.categoryId || p.category_ids.includes(filter.categoryId))
    .filter((p) => !filter.regionId || p.region_ids.includes(filter.regionId))
    .sort((a, b) => Number(b.verified) - Number(a.verified) || (b.rating ?? 0) - (a.rating ?? 0));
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
