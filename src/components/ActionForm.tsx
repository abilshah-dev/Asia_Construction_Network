"use client";

import { useActionState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { FormState } from "@/lib/actions";

/** Обёртка формы: отправка через server action, сообщения об ошибке и успехе. */
export function ActionForm(props: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  doneText: string;
  children: ReactNode;
}) {
  const t = useTranslations("form");
  const [state, formAction, pending] = useActionState<FormState, FormData>(props.action, { status: "idle" });

  if (state.status === "done") {
    return <div className="card border-green-600/40 bg-green-600/5 text-center font-medium">✓ {props.doneText}</div>;
  }
  return (
    <form action={formAction} className="card grid gap-4">
      {props.children}
      {state.status === "invalid" && <p className="text-sm text-red-600">{t("required")}</p>}
      {state.status === "files" && <p className="text-sm text-red-600">{t("filesError")}</p>}
      {state.status === "error" && <p className="text-sm text-red-600">{t("error")}</p>}
      <button className="btn justify-self-start" disabled={pending}>
        {pending ? t("sending") : t("submit")}
      </button>
    </form>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="text-muted">{label}</span>
      {children}
    </label>
  );
}
