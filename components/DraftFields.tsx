"use client";
import { t } from "@/lib/dictionary";
import type { Draft } from "@/lib/draft";
import { TYPES, type DocType, type Lang } from "@/lib/types";
import { DatePair } from "./DatePair";
import { Field, SelectField } from "./Field";
import { JobChips } from "./JobChips";
import { useLists } from "./ListsProvider";

/** The details of a new decision, law or circular. */
export function DraftFields({ lang, draft, onChange }: { lang: Lang; draft: Draft; onChange: (part: Partial<Draft>) => void }) {
  const d = t(lang);
  const { topics } = useLists();
  return (
    <div className="form-grid">
      <SelectField label={d.type} value={draft.type} onChange={(x) => onChange({ type: x as DocType })} options={TYPES.map((x) => ({ value: x, label: d.types[x] }))} />
      <Field label={d.newNumber}><input inputMode="numeric" maxLength={5} value={draft.number} onChange={(e) => onChange({ number: e.target.value })} /></Field>
      <Field label={d.newYear}><input inputMode="numeric" maxLength={4} value={draft.year} onChange={(e) => onChange({ year: e.target.value })} /></Field>
      <SelectField label={d.topic} value={draft.topic} onChange={(topic) => onChange({ topic })}
        options={[{ value: "", label: d.none }, ...topics.map((x) => ({ value: x.id, label: x[lang] }))]} />
      <DatePair lang={lang} label={d.date} value={draft.date} onChange={(date) => onChange({ date })} />
      <JobChips lang={lang} value={draft.jobs} onChange={(jobs) => onChange({ jobs })} />
    </div>
  );
}
