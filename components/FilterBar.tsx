import { JOBS, TOPICS } from "@/data/lists";
import { t } from "@/lib/dictionary";
import { FIELDS, type Field, type Query } from "@/lib/search";
import type { Lang } from "@/lib/types";
import { DatePair } from "./DatePair";
import { SelectField } from "./Field";

export function FilterBar({ lang, query, years, onChange }: {
  lang: Lang; query: Query; years: string[]; onChange: (part: Partial<Query>) => void;
}) {
  const d = t(lang);
  const any = { value: "", label: d.any };
  const named = (x: { id: string; ar: string; en: string }) => ({ value: x.id, label: x[lang] });
  return (
    <div className="filters" role="group" aria-label={d.filters}>
      <SelectField label={d.field} value={query.field} onChange={(v) => onChange({ field: v as Field })}
        options={FIELDS.map((f) => ({ value: f, label: d.fields[f] }))} />
      <SelectField label={d.year} value={query.year} onChange={(year) => onChange({ year })}
        options={[any, ...years.map((y) => ({ value: y, label: y }))]} />
      <SelectField label={d.topic} value={query.topic} onChange={(topic) => onChange({ topic })} options={[any, ...TOPICS.map(named)]} />
      <SelectField label={d.job} value={query.job} onChange={(job) => onChange({ job })} options={[any, ...JOBS.map(named)]} />
      <DatePair lang={lang} label={d.date} value={query.date} onChange={(date) => onChange({ date })} />
    </div>
  );
}
