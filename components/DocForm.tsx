"use client";
import { useActionState, useState } from "react";
import { saveDocument } from "@/lib/admin-actions";
import { t } from "@/lib/dictionary";
import type { DocField } from "@/lib/document-form";
import type { DocRow } from "@/lib/library";
import { TYPES, type DocType, type Lang } from "@/lib/types";
import { ButtonLink } from "./Button";
import { DatePair } from "./DatePair";
import { CheckList } from "./CheckList";
import { Field, SelectField } from "./Field";
import { useLists } from "./ListsProvider";
import { ServerForm } from "./ServerForm";

/** Adds a document, or edits the one in `row`. */
export function DocForm({ lang, row, others }: { lang: Lang; row?: DocRow; others: { id: string; label: string }[] }) {
  const d = t(lang);
  const { jobs, topics } = useLists();
  const [state, send, pending] = useActionState(saveDocument.bind(null, row?.id ?? null), {});
  const [type, setType] = useState<DocType>(row?.type ?? "decision");
  const [status, setStatus] = useState(row?.status ?? "in_force");
  const [topic, setTopic] = useState(row?.topic_id ?? "");
  const [date, setDate] = useState(row?.issue_date ?? "");

  const problem = (key: DocField) => { const p = state.fields?.[key]; return p && d.fieldProblems[p]; };
  const input = (key: DocField) => ({ name: key, "aria-invalid": !!state.fields?.[key] });
  const text = (key: "title_ar" | "title_en" | "reference", label: string, dir: "rtl" | "ltr" | "auto", wide = true) => (
    <Field label={label} problem={problem(key)} wide={wide}><input {...input(key)} dir={dir} defaultValue={row?.[key] ?? ""} /></Field>
  );
  const area = (key: "body_ar" | "body_en" | "memo_ar" | "memo_en", label: string, rows: number) => (
    <Field label={label} problem={problem(key)} hint={d.oneParagraph}>
      <textarea {...input(key)} rows={rows} dir={key.endsWith("ar") ? "rtl" : "ltr"} defaultValue={row?.[key]?.join("\n") ?? ""} />
    </Field>
  );

  return (
    <ServerForm lang={lang} state={state} problem={state.problem && d.accountProblems[state.problem]} send={send} pending={pending} submit={d.saveDocument}
      extra={<ButtonLink look="line" href={`/${lang}/manage/documents`}>{d.cancel}</ButtonLink>}>
      <div className="form-grid">
        <SelectField name="type" label={d.type} value={type} onChange={(x) => setType(x as DocType)} options={TYPES.map((x) => ({ value: x, label: d.types[x] }))} />
        <Field label={d.number} problem={problem("number")}><input {...input("number")} inputMode="numeric" maxLength={5} defaultValue={row?.number} /></Field>
        <Field label={d.year} problem={problem("year")}><input {...input("year")} inputMode="numeric" maxLength={4} defaultValue={row?.year} /></Field>
        {text("reference", d.optional(d.reference), "auto", false)}
        <SelectField name="status" label={d.status} value={status} onChange={(x) => setStatus(x as DocRow["status"])}
          options={[{ value: "in_force", label: d.inForce }, { value: "cancelled", label: d.cancelled }]} />
        <SelectField name="topic_id" label={d.topic} value={topic} onChange={setTopic}
          options={[{ value: "", label: d.none }, ...topics.map((x) => ({ value: x.id, label: x[lang] }))]} />
        <input type="hidden" name="issue_date" value={date} />
        <DatePair lang={lang} label={d.optional(d.date)} hint={problem("issue_date")} value={date} onChange={setDate} />
        {text("title_ar", d.inArabic(d.title), "rtl")}
        {text("title_en", d.optional(d.inEnglish(d.title)), "ltr")}
        <div className="field-wide text-pair">
          {area("body_ar", d.inArabic(d.text), 12)}
          {area("body_en", d.optional(d.inEnglish(d.text)), 12)}
        </div>
        {/* Hidden for other types, so the text is not lost when the type changes by mistake. */}
        <div className="field-wide text-pair" hidden={type !== "law"}>
          {area("memo_ar", d.optional(d.inArabic(d.memo)), 6)}
          {area("memo_en", d.optional(d.inEnglish(d.memo)), 6)}
        </div>
        <CheckList name="job_ids" label={d.job} options={jobs.map((x) => ({ id: x.id, label: x[lang] }))} chosen={row?.job_ids ?? []} />
        <CheckList name="related_ids" label={d.related} options={others} chosen={(row?.related_ids ?? []).map(String)} />
      </div>
    </ServerForm>
  );
}
