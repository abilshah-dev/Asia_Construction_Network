"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { toLocale } from "@/i18n/request";
import { createProviderApplication, createRequest } from "./data";
import type { ProviderType } from "./types";

export type FormState = { status: "idle" | "done" | "invalid" | "error" };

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

const TYPES: ProviderType[] = ["brigade", "specialist", "equipment", "supplier"];

export async function submitProvider(_: FormState, form: FormData): Promise<FormState> {
  const type = str(form, "type") as ProviderType;
  const input = {
    type: TYPES.includes(type) ? type : "specialist",
    name: str(form, "name"),
    phone: str(form, "phone"),
    telegram_username: str(form, "telegram").replace(/^@/, ""),
    category_slug: str(form, "category"),
    region_slug: str(form, "region"),
    description: str(form, "about"),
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
