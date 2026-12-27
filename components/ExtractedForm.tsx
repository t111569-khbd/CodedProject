"use client";
import { useState, type FormEvent } from "react";
import { JOBS, TOPICS } from "@/data/lists";
import { t } from "@/lib/dictionary";
import type { Extracted } from "@/lib/extract";
import { UNCLEAR } from "@/lib/scan-lines";
import { TYPES, type DocType, type Lang } from "@/lib/types";
import { Button } from "./Button";
import { Field, SelectField } from "./Field";

/** Shows what was read from the PDF so the user can correct it before saving. */
export function ExtractedForm({ lang, found, scannedPages, failed, onSave, onCancel }: {
  lang: Lang; found: Extracted; scannedPages: number[]; failed: boolean; onSave: (values: Extracted) => void; onCancel: () => void;
}) {
  const d = t(lang);
  const [v, setV] = useState(found);
  const set = (part: Partial<Extracted>) => setV((old) => ({ ...old, ...part }));
  const hint = (key: "number" | "year" | "reference" | "title" | "date") => (found[key] ? undefined : d.notFoundField);
  const textDir = found.lang === "ar" ? "rtl" : "ltr";

  function submit(e: FormEvent) {
    e.preventDefault();
    onSave(v);
  }
  return (
    <form className="extracted" onSubmit={submit}>
      <h2>{d.review}</h2>
      <p>{d.reviewText}</p>
      {scannedPages.length > 0 && <p className="note note-warn">{d.scanNote(scannedPages)}{(found.body + found.memo).includes(UNCLEAR) && ` ${d.unclearNote}`}</p>}
      {found.hiddenIds > 0 && <p className="note">{d.hiddenIds(found.hiddenIds)}</p>}
      <div className="form-grid">
        <Field label={d.title} hint={hint("title")} wide>
          <input required dir="auto" value={v.title} onChange={(e) => set({ title: e.target.value })} />
        </Field>
        <SelectField label={d.type} value={v.type} onChange={(x) => set({ type: x as DocType })} options={TYPES.map((x) => ({ value: x, label: d.types[x] }))} />
        <Field label={d.number} hint={hint("number")}>
          <input required inputMode="numeric" pattern="[0-9]{1,5}" value={v.number} onChange={(e) => set({ number: e.target.value })} />
        </Field>
        <Field label={d.year} hint={hint("year")}>
          <input required inputMode="numeric" pattern="(19|20)[0-9]{2}" value={v.year} onChange={(e) => set({ year: e.target.value })} />
        </Field>
        <Field label={d.reference} hint={hint("reference")}>
          <input dir="auto" value={v.reference} onChange={(e) => set({ reference: e.target.value })} />
        </Field>
        <Field label={d.date} hint={hint("date")}>
          <input type="date" value={v.date} onChange={(e) => set({ date: e.target.value })} />
        </Field>
        <SelectField label={d.topic} value={v.topic} onChange={(topic) => set({ topic })}
          options={[{ value: "", label: d.none }, ...TOPICS.map((x) => ({ value: x.id, label: x[lang] }))]} />
        <fieldset className="field field-wide">
          <legend className="field-label">{d.job}</legend>
          <div className="chips">
            {JOBS.map((job) => (
              <label key={job.id} className="chip chip-check">
                <input type="checkbox" checked={v.jobs.includes(job.id)}
                  onChange={(e) => set({ jobs: e.target.checked ? [...v.jobs, job.id] : v.jobs.filter((x) => x !== job.id) })} />
                {job[lang]}
              </label>
            ))}
          </div>
        </fieldset>
        <Field label={d.text} wide>
          <textarea required rows={12} dir={textDir} value={v.body} onChange={(e) => set({ body: e.target.value })} />
        </Field>
        {v.type === "law" && (
          <Field label={d.memo} wide>
            <textarea rows={6} dir={textDir} value={v.memo} onChange={(e) => set({ memo: e.target.value })} />
          </Field>
        )}
      </div>
      {failed && <p className="error" role="alert">{d.saveFailed}</p>}
      <div className="tools">
        <Button type="submit">{d.save}</Button>
        <Button look="line" onClick={onCancel}>{d.otherFile}</Button>
      </div>
    </form>
  );
}
