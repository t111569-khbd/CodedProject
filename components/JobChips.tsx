"use client";
import { t } from "@/lib/dictionary";
import type { Lang } from "@/lib/types";
import { useLists } from "./ListsProvider";

/** Job titles that can be switched on and off. */
export function JobChips({ lang, value, onChange }: { lang: Lang; value: string[]; onChange: (jobs: string[]) => void }) {
  const { jobs } = useLists();
  return (
    <fieldset className="field field-wide">
      <legend className="field-label">{t(lang).job}</legend>
      <div className="chips">
        {jobs.map((job) => (
          <label key={job.id} className="chip chip-check">
            <input type="checkbox" checked={value.includes(job.id)}
              onChange={(e) => onChange(e.target.checked ? [...value, job.id] : value.filter((x) => x !== job.id))} />
            {job[lang]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
