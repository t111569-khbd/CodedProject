"use client";
import { useMemo, useRef, useState } from "react";
import { DOCUMENTS } from "@/data/documents";
import { t } from "@/lib/dictionary";
import { useSavedDocs } from "@/lib/saved";
import { EMPTY_QUERY, searchDocs, toParams, yearsOf, type Query } from "@/lib/search";
import type { DocType, Lang } from "@/lib/types";
import { Button } from "./Button";
import { DocRow } from "./DocRow";
import { ExportBar } from "./ExportBar";
import { FilterBar } from "./FilterBar";
import { TypeTabs } from "./TypeTabs";

/** Search box, filters, results and export. Used by the search page and by each section. */
export function DocBrowser({ lang, initial, fixedType }: { lang: Lang; initial: Query; fixedType?: DocType }) {
  const d = t(lang);
  const saved = useSavedDocs();
  const [query, setQuery] = useState(initial);
  // A date conversion can finish after other filters have changed, so always build on the newest search.
  const latest = useRef(initial);

  const docs = useMemo(() => [...saved, ...DOCUMENTS], [saved]);
  const allTypes = useMemo(() => searchDocs(docs, { ...query, type: "" }), [docs, query]);
  const results = query.type ? allTypes.filter((x) => x.type === query.type) : allTypes;
  const count = (type: DocType) => allTypes.filter((x) => x.type === type).length;

  function change(part: Partial<Query>) {
    const next = { ...latest.current, ...part };
    latest.current = next;
    setQuery(next);
    // Keep the address in step, so a search can be shared or kept when the language changes.
    window.history.replaceState(null, "", window.location.pathname + toParams(fixedType ? { ...next, type: "" } : next));
  }

  return (
    <>
      <form className="browser-form no-print" role="search" onSubmit={(e) => e.preventDefault()}>
        <input type="search" value={query.q} aria-label={d.searchLabel} placeholder={d.placeholder} onChange={(e) => change({ q: e.target.value })} />
        <FilterBar lang={lang} query={query} years={yearsOf(docs)} onChange={change} />
      </form>
      {!fixedType && (
        <TypeTabs lang={lang} value={query.type} onChange={(type) => change({ type })}
          counts={{ decision: count("decision"), law: count("law"), circular: count("circular") }} />
      )}
      <section className="results">
        <div className="results-head">
          <h2 aria-live="polite">{d.count(results.length)}{query.q.trim() && <bdi className="results-q"> “{query.q.trim()}”</bdi>}</h2>
          {results.length > 0 && <ExportBar docs={results} lang={lang} />}
        </div>
        {results.length > 0
          ? <ul className="rows">{results.map((doc) => <DocRow key={doc.id} doc={doc} lang={lang} q={query.q} />)}</ul>
          : (
            <div className="empty">
              <p>{d.emptyText}</p>
              <Button onClick={() => change({ ...EMPTY_QUERY, type: fixedType ?? "" })}>{d.clear}</Button>
            </div>
          )}
      </section>
    </>
  );
}
