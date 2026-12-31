import { toParagraphs, type Draft } from "@/lib/draft";
import { citation } from "@/lib/format";

/** The new document as it is printed. */
export function DraftPaper({ draft }: { draft: Draft }) {
  const { lang } = draft.source;
  return (
    <article className="print-only draft-paper" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      {draft.kind === "document" && draft.number && draft.year && <p>{citation(draft, lang)}</p>}
      <h1>{draft.title}</h1>
      {toParagraphs(draft.body).map((p, i) => <p key={i}>{p}</p>)}
    </article>
  );
}
