"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { t } from "@/lib/dictionary";
import { jobNames, textProps, topicName } from "@/lib/format";
import { snippet } from "@/lib/search";
import { docPath, type Doc, type Lang } from "@/lib/types";
import { CancelledTag } from "./CancelledTag";
import { Highlight } from "./Highlight";
import { useLists } from "./ListsProvider";
import { docMorph, Morph } from "./Morph";
import { NumberPlate } from "./NumberPlate";

export function DocRow({ doc, lang, q = "", brief, children }: { doc: Doc; lang: Lang; q?: string; brief?: boolean; children?: ReactNode }) {
  const d = t(lang);
  const lists = useLists();
  const jobs = jobNames(doc, lang, lists);
  const topic = topicName(doc, lang, lists);
  return (
    <li className="row">
      <Link href={docPath(lang, doc)} className="row-link">
        <Morph name={docMorph("plate", doc)}><NumberPlate doc={doc} lang={lang} /></Morph>
        <span className="row-main">
          <Morph name={docMorph("title", doc)}><span className="row-title" {...textProps(doc, "title", lang)}><Highlight text={doc.title[lang]} q={q} /></span></Morph>
          {!brief && <span className="row-text" {...textProps(doc, "body", lang)}><Highlight text={snippet(doc, q, lang)} q={q} /></span>}
          <span className="row-meta">
            <CancelledTag doc={doc} lang={lang} />
            {doc.reference && <span><bdi>{doc.reference}</bdi></span>}
            {topic && <span>{topic}</span>}
            {!brief && jobs.length > 0 && <span>{jobs.join(lang === "ar" ? "، " : ", ")}</span>}
            {doc.savedLang && <strong>{d.savedTag}</strong>}
          </span>
        </span>
      </Link>
      {children}
    </li>
  );
}
