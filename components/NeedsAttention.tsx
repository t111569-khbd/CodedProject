import Link from "next/link";
import type { Need } from "@/lib/dashboard";
import { t } from "@/lib/dictionary";
import type { Lang } from "@/lib/types";

/** How many documents one group names. The rest move up as these are fixed. */
const SHOWN = 10;

/** Documents that miss something, in groups that open. Each one leads to its edit screen. */
export function NeedsAttention({ lang, groups }: { lang: Lang; groups: { need: Need; docs: { id: number; name: string }[] }[] }) {
  const d = t(lang).dashboard;
  return (
    <section className="block">
      <h2>{d.attention}</h2>
      {groups.length === 0 ? <p className="note">{d.nothing}</p> : (
        <div className="needs">
          {groups.map(({ need, docs }) => (
            <details key={need}>
              <summary><span>{d.needs[need]}</span><b>{docs.length}</b></summary>
              <ul>
                {docs.slice(0, SHOWN).map((x) => <li key={x.id}><Link href={`/${lang}/manage/documents/${x.id}`}>{x.name}</Link></li>)}
                {docs.length > SHOWN && <li>{d.more(docs.length - SHOWN)}</li>}
              </ul>
            </details>
          ))}
        </div>
      )}
      <p className="field-hint">{d.attentionHint}</p>
    </section>
  );
}
