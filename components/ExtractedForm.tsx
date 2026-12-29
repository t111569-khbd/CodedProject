"use client";
import { useRef, useState, type FormEvent } from "react";
import { t } from "@/lib/dictionary";
import type { Extracted } from "@/lib/extract";
import type { ScanPage } from "@/lib/pdf";
import { findDoubt, UNCLEAR, type Doubt } from "@/lib/scan-lines";
import { TYPES, type DocType, type Lang } from "@/lib/types";
import { Button } from "./Button";
import { DatePair } from "./DatePair";
import { Field, SelectField } from "./Field";
import { useLists } from "./ListsProvider";
import { ScanCheck } from "./ScanCheck";

/** Shows what was read from the PDF so the user can correct it before saving. */
export function ExtractedForm({ lang, found, scans, failed, onSave, onCancel }: {
  lang: Lang; found: Extracted; scans: ScanPage[]; failed: boolean; onSave: (values: Extracted) => void; onCancel: () => void;
}) {
  const d = t(lang);
  const { jobs, topics } = useLists();
  const [v, setV] = useState(found);
  const set = (part: Partial<Extracted>) => setV((old) => ({ ...old, ...part }));
  const hint = (key: "number" | "year" | "reference" | "title" | "date") => (found[key] ? undefined : d.notFoundField);
  const textDir = found.lang === "ar" ? "rtl" : "ltr";

  const bodyBox = useRef<HTMLTextAreaElement>(null);
  const memoBox = useRef<HTMLTextAreaElement>(null);

  /** Select a doubtful word in the text, so typing replaces it. */
  function pick(doubt: Doubt) {
    for (const box of [bodyBox.current, memoBox.current]) {
      const place = box && findDoubt(box.value, doubt);
      if (!place) continue;
      box.focus({ preventScroll: true });
      box.setSelectionRange(...place);
      // Bring the selected line into the middle of the box.
      box.scrollTop = (place[0] / box.value.length) * box.scrollHeight - box.clientHeight / 2;
      return;
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    onSave(v);
  }
  return (
    <form className="extracted" onSubmit={submit}>
      <h2>{d.review}</h2>
      <p>{d.reviewText}</p>
      {scans.length > 0 && <p className="note note-warn">{d.scanNote(scans.map((s) => s.page))}{(found.body + found.memo).includes(UNCLEAR) && ` ${d.unclearNote}`}</p>}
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
        <SelectField label={d.topic} value={v.topic} onChange={(topic) => set({ topic })}
          options={[{ value: "", label: d.none }, ...topics.map((x) => ({ value: x.id, label: x[lang] }))]} />
        <DatePair lang={lang} label={d.date} hint={hint("date")} value={v.date} onChange={(date) => set({ date })} />
        <fieldset className="field field-wide">
          <legend className="field-label">{d.job}</legend>
          <div className="chips">
            {jobs.map((job) => (
              <label key={job.id} className="chip chip-check">
                <input type="checkbox" checked={v.jobs.includes(job.id)}
                  onChange={(e) => set({ jobs: e.target.checked ? [...v.jobs, job.id] : v.jobs.filter((x) => x !== job.id) })} />
                {job[lang]}
              </label>
            ))}
          </div>
        </fieldset>
        <div className={scans.length ? "scan-row" : "field-wide"}>
          {scans.length > 0 && <ScanCheck lang={lang} scans={scans} onPick={pick} />}
          <Field label={d.text}>
            <textarea ref={bodyBox} required rows={scans.length ? 18 : 12} dir={textDir} value={v.body} onChange={(e) => set({ body: e.target.value })} />
          </Field>
        </div>
        {v.type === "law" && (
          <Field label={d.memo} wide>
            <textarea ref={memoBox} rows={6} dir={textDir} value={v.memo} onChange={(e) => set({ memo: e.target.value })} />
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
