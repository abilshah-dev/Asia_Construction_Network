// Генерирует supabase/seed.sql из src/lib/demo-data.ts, чтобы демо и база совпадали.
// Запуск: npm run seed:sql

import { writeFileSync } from "node:fs";
import { categories, markets, providers, regions } from "../src/lib/demo-data";

const q = (v: unknown): string => {
  if (v === null || v === undefined) return "null";
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (Array.isArray(v)) return `'{${v.join(",")}}'`;
  return `'${String(v).replaceAll("'", "''")}'`;
};

/**
 * insert ... values. Файл можно запускать повторно на рабочей базе:
 * справочники (key = первичный ключ) обновляются, остальные строки добавляются, только если их ещё нет.
 */
const rows = (table: string, items: Record<string, unknown>[], key?: string) => {
  const cols = Object.keys(items[0]);
  const values = items.map((i) => `  (${cols.map((c) => q(i[c])).join(", ")})`).join(",\n");
  const onConflict = key
    ? `on conflict (${key}) do update set ${cols.filter((c) => c !== key).map((c) => `${c} = excluded.${c}`).join(", ")}`
    : "on conflict do nothing";
  return `insert into ${table} (${cols.join(", ")}) values\n${values}\n${onConflict};\n`;
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const providerRows = providers.map(({ category_ids, region_ids, ...p }) => ({ ...p, experience: p.experience ?? "", status: "published" }));

const sql = [
  "-- Сгенерировано scripts/make-seed.ts. Не править руками.\n-- Можно запускать повторно: справочники обновятся, демо-исполнители не задублируются.",
  rows("markets", markets, "code"),
  rows("regions", regions, "id"),
  rows("categories", categories, "id"),
  // Демо-исполнители обновляются по id (например, новый тип или опыт), новые добавляются.
  rows("providers", providerRows, "id"),
  rows("provider_categories", providers.flatMap((p) => p.category_ids.map((id) => ({ provider_id: p.id, category_id: id })))),
  rows("provider_regions", providers.flatMap((p) => p.region_ids.map((id) => ({ provider_id: p.id, region_id: id })))),
  "select setval('regions_id_seq', (select max(id) from regions));",
  "select setval('categories_id_seq', (select max(id) from categories));",
  "",
].join("\n");

writeFileSync(new URL("../supabase/seed.sql", import.meta.url), sql);
console.log("supabase/seed.sql обновлён");
