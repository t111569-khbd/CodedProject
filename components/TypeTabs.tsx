import { t } from "@/lib/dictionary";
import { SECTION_OF, TYPES, type DocType, type Lang } from "@/lib/types";

export function TypeTabs({ lang, value, counts, onChange }: {
  lang: Lang; value: DocType | ""; counts: Record<DocType, number>; onChange: (type: DocType | "") => void;
}) {
  const d = t(lang);
  const total = TYPES.reduce((n, x) => n + counts[x], 0);
  const tabs: [DocType | "", string, number][] = [["", d.any, total], ...TYPES.map((x): [DocType, string, number] => [x, d.sections[SECTION_OF[x]], counts[x]])];
  return (
    <div className="tabs" role="group" aria-label={d.type}>
      {tabs.map(([type, label, n]) => (
        <button key={type} type="button" className="tab" data-type={type || undefined} aria-pressed={value === type} onClick={() => onChange(type)}>
          {label} <span>{n}</span>
        </button>
      ))}
    </div>
  );
}
