"use client";
import { partLabel } from "@/lib/format";
import { t } from "@/lib/dictionary";
import type { Doc, Lang } from "@/lib/types";
import { CopyButton } from "./CopyButton";

/** The numbered articles of a document. Uploaded text is shown as it was read. */
export function Paragraphs({ doc, lang, getCopy }: { doc: Doc; lang: Lang; getCopy: (text: string, label: string) => string }) {
  if (doc.savedLang) return <PlainText items={doc.body[lang]} doc={doc} />;
  return (
    <ol className="articles">
      {doc.body[lang].map((text, i) => {
        const label = partLabel(doc, i, lang);
        return (
          <li key={i}>
            <div className="article-head">
              <h3>{label}</h3>
              <CopyButton look="quiet" className="no-print" lang={lang} aria-label={`${t(lang).copyPart} ${label}`} getText={() => getCopy(text, label)}>{t(lang).copyPart}</CopyButton>
            </div>
            <p>{text}</p>
          </li>
        );
      })}
    </ol>
  );
}

export function PlainText({ items, doc }: { items: string[]; doc: Doc }) {
  const own = doc.savedLang && { lang: doc.savedLang, dir: doc.savedLang === "ar" ? "rtl" : "ltr" };
  return <div className="plain-text" {...own}>{items.map((p, i) => <p key={i}>{p}</p>)}</div>;
}
