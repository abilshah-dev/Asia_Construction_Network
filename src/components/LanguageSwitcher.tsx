"use client";

import { useTransition } from "react";
import { setLocale } from "@/lib/actions";

const LABELS: Record<string, string> = { ru: "РУ", ky: "КЫ" };

export function LanguageSwitcher({ current }: { current: string }) {
  const [pending, start] = useTransition();
  return (
    <div className="flex shrink-0 overflow-hidden rounded-md border border-border text-xs font-semibold">
      {Object.entries(LABELS).map(([code, label]) => (
        <button
          key={code}
          type="button"
          disabled={pending}
          onClick={() => start(() => setLocale(code))}
          className={`px-2 py-2 ${code === current ? "bg-ink text-white dark:bg-tint" : "hover:text-brand-text"}`}
          aria-pressed={code === current}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
