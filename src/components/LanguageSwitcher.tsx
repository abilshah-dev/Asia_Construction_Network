"use client";

import { useTransition } from "react";
import { setLocale } from "@/lib/actions";

const LABELS: Record<string, string> = { ru: "РУ", ky: "КЫ" };

export function LanguageSwitcher({ current }: { current: string }) {
  const [pending, start] = useTransition();
  return (
    <div className="flex overflow-hidden rounded-lg border border-border text-xs font-semibold">
      {Object.entries(LABELS).map(([code, label]) => (
        <button
          key={code}
          type="button"
          disabled={pending}
          onClick={() => start(() => setLocale(code))}
          className={`px-2 py-1.5 ${code === current ? "bg-brand text-white" : "hover:text-brand"}`}
          aria-pressed={code === current}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
