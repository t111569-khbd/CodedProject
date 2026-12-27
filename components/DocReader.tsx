"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { findDocument } from "@/data/documents";
import { t } from "@/lib/dictionary";
import { citation, partLabel } from "@/lib/format";
import { docPath, SECTION_OF, type Doc, type Lang } from "@/lib/types";
import { DocFacts } from "./DocFacts";
import { DocRow } from "./DocRow";
import { NumberPlate } from "./NumberPlate";
import { Paragraphs, PlainText } from "./Paragraphs";
import { ReaderTools } from "./ReaderTools";
import { RewritePanel } from "./RewritePanel";

export function DocReader({ doc, lang, children }: { doc: Doc; lang: Lang; children?: ReactNode }) {
  const d = t(lang);
  const [withNumber, setWithNumber] = useState(true);
  const [rewriting, setRewriting] = useState(false);
  const cite = citation(doc, lang);
  const section = SECTION_OF[doc.type];
  const related = doc.related.flatMap((id) => findDocument(id) ?? []);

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
            <NumberPlate doc={doc} lang={lang} large />
            <div>
              <p className="document-cite">{cite}</p>
              <h1 dir={doc.savedLang ? "auto" : undefined}>{doc.title[lang]}</h1>
            </div>
          </header>
          <DocFacts doc={doc} lang={lang} />
          <ReaderTools lang={lang} withNumber={withNumber} onWithNumber={setWithNumber} getText={fullText}
            getLink={() => `${cite}: ${doc.title[lang]}\n${location.origin}${docPath(lang, doc)}`}
            rewriteOpen={rewriting} onRewrite={() => setRewriting(!rewriting)} />
          {children}
          <section className="document-part">
            <h2>{d.text}</h2>
            <Paragraphs doc={doc} lang={lang} getCopy={addNumber} />
          </section>
          {doc.memo && (
            <section className="document-part memo">
              <h2>{d.memo}</h2>
              <PlainText items={doc.memo[lang]} doc={doc} />
            </section>
          )}
        </article>
        {rewriting && <RewritePanel doc={doc} lang={lang} addNumber={addNumber} onClose={() => setRewriting(false)} />}
      </div>
      {related.length > 0 && (
        <section className="block no-print">
          <h2>{d.related}</h2>
          <ul className="rows">{related.map((r) => <DocRow key={r.id} doc={r} lang={lang} brief />)}</ul>
        </section>
      )}
    </>
  );
}
