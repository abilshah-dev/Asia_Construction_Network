"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { toLocale } from "@/i18n/request";
import { createProviderApplication, createRequest } from "./data";
import {
  ALLOWED_FILE_TYPES,
  DOCUMENT_KINDS,
  MAX_FILES,
  MAX_FILES_TOTAL_BYTES,
  PROVIDER_TYPES,
  type NewProvider,
} from "./types";

export type FormState = { status: "idle" | "done" | "invalid" | "files" | "error" };

/** Переключатель языка: запоминаем выбор на год. */
export async function setLocale(locale: string) {
  (await cookies()).set("locale", toLocale(locale), { maxAge: 60 * 60 * 24 * 365, path: "/" });
  revalidatePath("/", "layout");
}

const str = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

export async function submitRequest(_: FormState, form: FormData): Promise<FormState> {
  const input = {
    category_slug: str(form, "category"),
    region_slug: str(form, "region"),
    description: str(form, "description"),
    contact_name: str(form, "name"),
    phone: str(form, "phone"),
  };
  if (!input.description || !input.contact_name || !input.phone) return { status: "invalid" };
  try {
    await createRequest(input);
    return { status: "done" };
  } catch (e) {
    console.error(e);
    return { status: "error" };
  }
}

/** Файлы из полей doc_certificate, doc_diploma, doc_tech_passport. Пустые поля браузер присылает как файл без имени. */
function documentsFrom(form: FormData): NewProvider["documents"] | null {
  const docs = DOCUMENT_KINDS.flatMap((kind) =>
    form
      .getAll(`doc_${kind}`)
      .filter((f): f is File => f instanceof File && f.size > 0)
      .map((file) => ({ kind, file })),
  );
  const total = docs.reduce((sum, d) => sum + d.file.size, 0);
  if (docs.length > MAX_FILES || total > MAX_FILES_TOTAL_BYTES) return null;
  if (docs.some((d) => !ALLOWED_FILE_TYPES.includes(d.file.type))) return null;
  return docs;
}

export async function submitProvider(_: FormState, form: FormData): Promise<FormState> {
  const type = PROVIDER_TYPES.find((p) => p.type === str(form, "type"))?.type ?? "specialist";
  const years = Number.parseInt(str(form, "experience_years"), 10);
  const documents = documentsFrom(form);
  if (!documents) return { status: "files" };
  const input: NewProvider = {
    type,
    name: str(form, "name"),
    phone: str(form, "phone"),
    telegram_username: str(form, "telegram").replace(/^@/, ""),
    category_slug: str(form, "category"),
    region_slug: str(form, "region"),
    description: str(form, "about"),
    experience_years: Number.isFinite(years) && years >= 0 && years <= 70 ? years : null,
    experience: str(form, "experience").slice(0, 3000),
    // Техпаспорт имеет смысл только для техники и аренды: остальные поля формы его не показывают.
    documents: documents.filter((d) => d.kind !== "tech_passport" || type === "equipment" || type === "rental"),
  };
  if (!input.name || !input.phone || !input.category_slug) return { status: "invalid" };
  try {
    await createProviderApplication(input);
    return { status: "done" };
  } catch (e) {
    console.error(e);
    return { status: "error" };
  }
}
