"use client";

import { useState, type ChangeEvent } from "react";
import { useTranslations } from "next-intl";
import { Field } from "./ActionForm";
import {
  ALLOWED_FILE_TYPES,
  MAX_FILES,
  MAX_FILES_TOTAL_BYTES,
  PROVIDER_TYPES,
  type CategoryKind,
  type DocumentKind,
  type ProviderType,
} from "@/lib/types";

export type CategoryOption = { slug: string; kind: CategoryKind; label: string };

/**
 * Часть анкеты, которая зависит от типа исполнителя:
 * категории только из подходящего раздела каталога и поле техпаспорта только для техники и аренды.
 * Здесь же загрузка документов: фото сжимаются в браузере, чтобы уложиться в лимит запроса.
 */
export function ProviderTypeFields({ categories }: { categories: CategoryOption[] }) {
  const t = useTranslations("form");
  const [type, setType] = useState<ProviderType>("brigade");
  const [sizes, setSizes] = useState<Record<string, number[]>>({});

  const kind = PROVIDER_TYPES.find((p) => p.type === type)?.kind;
  const options = categories.filter((c) => c.kind === kind);
  const withPassport = type === "equipment" || type === "rental";

  const docs: DocumentKind[] = withPassport ? ["tech_passport", "certificate"] : ["certificate", "diploma"];
  const visible = Object.entries(sizes).filter(([k]) => docs.includes(k as DocumentKind));
  const count = visible.reduce((n, [, v]) => n + v.length, 0);
  const total = visible.reduce((n, [, v]) => n + v.reduce((a, b) => a + b, 0), 0);
  const tooMuch = count > MAX_FILES || total > MAX_FILES_TOTAL_BYTES;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("type")}>
          <select name="type" className="field" value={type} onChange={(e) => setType(e.target.value as ProviderType)}>
            {PROVIDER_TYPES.map((p) => (
              <option key={p.type} value={p.type}>{t(`types.${p.type}`)}</option>
            ))}
          </select>
        </Field>
        <Field label={`${t("category")} *`}>
          {/* key сбрасывает выбор при смене типа, чтобы не отправить категорию из другого раздела */}
          <select key={type} name="category" required className="field" defaultValue="">
            <option value="" disabled>{t("choose")}</option>
            {options.map((c) => (
              <option key={c.slug} value={c.slug}>{c.label}</option>
            ))}
          </select>
        </Field>
      </div>

      <fieldset className="grid min-w-0 gap-3 rounded-lg border border-border p-4">
        <legend className="px-1 text-sm font-medium">{t("documents")}</legend>
        <p className="text-xs text-muted">{t("documentsHint")}</p>
        {docs.map((doc) => (
          <Field key={doc} label={t(`doc.${doc}`)}>
            <input
              type="file"
              name={`doc_${doc}`}
              multiple
              accept={ALLOWED_FILE_TYPES.join(",")}
              className="w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-tint file:px-3 file:py-1.5 file:text-sm"
              onChange={async (e) => {
                const list = await shrinkFiles(e);
                setSizes((prev) => ({ ...prev, [doc]: list }));
              }}
            />
          </Field>
        ))}
        {count > 0 && (
          <p className={`text-xs ${tooMuch ? "text-red-600 dark:text-red-400" : "text-muted"}`}>
            {t("filesSummary", { count, size: (total / 1024 / 1024).toFixed(1) })}
            {tooMuch && ` ${t("filesTooMuch", { max: MAX_FILES, mb: MAX_FILES_TOTAL_BYTES / 1024 / 1024 })}`}
          </p>
        )}
      </fieldset>
    </>
  );
}

/** Сжать фото в выбранных файлах (длинная сторона до 1600 px, JPEG) и подменить их в самом поле. */
async function shrinkFiles(e: ChangeEvent<HTMLInputElement>): Promise<number[]> {
  const input = e.currentTarget;
  const files = Array.from(input.files ?? []);
  const result = await Promise.all(files.map(shrinkImage));
  try {
    const dt = new DataTransfer();
    result.forEach((f) => dt.items.add(f));
    input.files = dt.files;
  } catch {
    // Старый браузер без DataTransfer: отправятся исходные файлы, сервер проверит размер.
    return files.map((f) => f.size);
  }
  return result.map((f) => f.size);
}

async function shrinkImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.size < 400 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}
