"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { t } from "@/lib/dictionary";
import { citation, partLabel, textProps } from "@/lib/format";
import { docKey, docPath, SECTION_OF, type Doc, type Lang } from "@/lib/types";
import { CancelledTag } from "./CancelledTag";
import { DocFacts } from "./DocFacts";
import { DocRow } from "./DocRow";
import { docMorph, Morph } from "./Morph";
import { NumberPlate } from "./NumberPlate";
import { Paragraphs, PlainText } from "./Paragraphs";
import { ReaderTools } from "./ReaderTools";
import { RewritePanel } from "./RewritePanel";

export function DocReader({ doc, related = [], files, lang, children }: { doc: Doc; related?: Doc[]; files?: ReactNode; lang: Lang; children?: ReactNode }) {
  const d = t(lang);
  const [withNumber, setWithNumber] = useState(true);
  const [rewriting, setRewriting] = useState(false);
  const cite = citation(doc, lang);
  const section = SECTION_OF[doc.type];

  const addNumber = (text: string, label?: string) => {
    if (!withNumber) return text;
    const source = [label, cite, doc.reference && `${d.reference}: ${doc.reference}`].filter(Boolean);
    return `${text}\n\n(${source.join(lang === "ar" ? "، " : ", ")})`;
  };
  const fullText = () => {
    const body = doc.savedLang ? doc.body[lang] : doc.body[lang].map((p, i) => `${partLabel(doc, i, lang)}\n${p}`);
    const memo = doc.memo ? [d.memo, ...doc.memo[lang]] : [];
    return addNumber([doc.title[lang], ...body, ...memo].join("\n\n"));
  };

  return (
    <>
      <nav className="crumbs no-print" aria-label={d.breadcrumb}>
        <Link href={`/${lang}`}>{d.home}</Link><span aria-hidden="true">/</span>
        <Link href={`/${lang}/${section}`}>{d.sections[section]}</Link><span aria-hidden="true">/</span>
        <span aria-current="page">{doc.number} / {doc.year}</span>
      </nav>
      <div className={rewriting ? "reader reader-split" : "reader"}>
        <article className="document" data-type={doc.type}>
          <header className="document-head">
            <Morph name={docMorph("plate", doc)}><NumberPlate doc={doc} lang={lang} large /></Morph>
            <div>
              <p className="document-cite">{cite} <CancelledTag doc={doc} lang={lang} /></p>
              <Morph name={docMorph("title", doc)}><h1 {...textProps(doc, "title", lang)}>{doc.title[lang]}</h1></Morph>
            </div>
          </header>
          <DocFacts doc={doc} lang={lang} />
          <ReaderTools lang={lang} withNumber={withNumber} onWithNumber={setWithNumber} getText={fullText}
            getLink={() => `${cite}: ${doc.title[lang]}\n${location.origin}${docPath(lang, doc)}`}
            rewriteOpen={rewriting} onRewrite={() => setRewriting(!rewriting)} />
          {children}
          {doc.cancelled && <p className="note note-cancelled">{d.cancelledNote}</p>}
          {lang === "en" && doc.noEnglish && <p className="note">{d.arabicOnly}</p>}
          <section className="document-part">
            <h2>{d.text}</h2>
            <Paragraphs doc={doc} lang={lang} getCopy={addNumber} />
          </section>
          {doc.memo && (
            <section className="document-part memo">
              <h2>{d.memo}</h2>
              <PlainText items={doc.memo[lang]} own={textProps(doc, "memo", lang)} />
            </section>
          )}
        </article>
        {rewriting && <RewritePanel doc={doc} lang={lang} addNumber={addNumber} onClose={() => setRewriting(false)} />}
      </div>
      {files && <section className="block no-print"><h2>{d.files}</h2>{files}</section>}
      {related.length > 0 && (
        <section className="block no-print">
          <h2>{d.related}</h2>
          <ul className="rows">{related.map((r) => <DocRow key={docKey(r)} doc={r} lang={lang} brief />)}</ul>
        </section>
      )}
    </>
  );
}
