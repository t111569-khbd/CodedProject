"use client";
import { useActionState } from "react";
import { saveEntry } from "@/lib/admin-actions";
import { t } from "@/lib/dictionary";
import type { ListRow } from "@/lib/library";
import type { EntryFormState, ListName } from "@/lib/list-form";
import type { Lang } from "@/lib/types";
import { Button } from "./Button";
import { Field } from "./Field";
import { ServerForm } from "./ServerForm";

/** Adds an entry to a list, or edits the one in `row`. */
export function EntryForm({ lang, list, row, onClose }: { lang: Lang; list: ListName; row?: ListRow; onClose: () => void }) {
  const d = t(lang);
  const [state, send, pending] = useActionState(async (old: EntryFormState, data: FormData) => {
    const result = await saveEntry(list, row?.id ?? null, old, data);
    if (result.done) onClose();
    return result;
  }, {});
  const problem = (key: "name_ar" | "name_en") => { const p = state.fields?.[key]; return p && d.fieldProblems[p]; };
  const english = d.inEnglish(d.title);
  return (
    <ServerForm lang={lang} state={state} problem={state.problem && d.accountProblems[state.problem]} send={send} pending={pending} submit={d.saveEntry}
      extra={<Button look="line" disabled={pending} onClick={onClose}>{d.cancel}</Button>}>
      <div className="form-grid entry-grid">
        <Field label={d.inArabic(d.title)} problem={problem("name_ar")}>
          <input name="name_ar" dir="rtl" maxLength={100} autoFocus aria-invalid={!!state.fields?.name_ar} defaultValue={row?.name_ar} />
        </Field>
        <Field label={list === "departments" ? english : d.optional(english)} problem={problem("name_en")}>
          <input name="name_en" dir="ltr" maxLength={100} aria-invalid={!!state.fields?.name_en} defaultValue={row?.name_en ?? ""} />
        </Field>
        {list === "topics" && (
          <Field label={d.optional(d.keywords)} hint={d.keywordsHint} wide>
            <input name="keywords" dir="auto" defaultValue={row?.keywords?.join(lang === "ar" ? "، " : ", ")} />
          </Field>
        )}
      </div>
    </ServerForm>
  );
}
