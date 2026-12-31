import { t } from "@/lib/dictionary";
import { sourceName, type Source } from "@/lib/draft";
import type { Lang } from "@/lib/types";
import { Button } from "./Button";

/** The document that was read, beside the new one. Each paragraph can be added to the new text. */
export function DraftSource({ lang, source, disabled, onAdd }: { lang: Lang; source: Source; disabled: boolean; onAdd: (paragraph: string) => void }) {
  const d = t(lang);
  const own = { lang: source.lang, dir: source.lang === "ar" ? "rtl" : "ltr" };
  const list = (items: string[]) => (
    <ul className="draft-parts">
      {items.map((text, i) => (
        <li key={i}>
          <p {...own}>{text}</p>
          <Button look="quiet" disabled={disabled} aria-label={d.addPartLabel(text.slice(0, 60))} onClick={() => onAdd(text)}>{d.addPart}</Button>
        </li>
      ))}
    </ul>
  );
  return (
    <section className="draft-source no-print" aria-labelledby="draft-source" tabIndex={0}>
      <h2 id="draft-source">{d.draftSource}</h2>
      <p className="rewrite-cite">{sourceName(source, lang)}</p>
      <p {...own}>{source.title}</p>
      <p className="field-hint">{d.draftSourceText}</p>
      {list(source.body)}
      {source.memo.length > 0 && <><h3>{d.memo}</h3>{list(source.memo)}</>}
    </section>
  );
}
