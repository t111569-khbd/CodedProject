import Link from "next/link";
import { t } from "@/lib/dictionary";
import { jobNames, topicName } from "@/lib/format";
import { snippet } from "@/lib/search";
import { docPath, type Doc, type Lang } from "@/lib/types";
import { Highlight } from "./Highlight";
import { NumberPlate } from "./NumberPlate";

export function DocRow({ doc, lang, q = "", brief }: { doc: Doc; lang: Lang; q?: string; brief?: boolean }) {
  const d = t(lang);
  const jobs = jobNames(doc, lang);
  const textDir = doc.savedLang ? "auto" : undefined;
  return (
    <li className="row">
      <Link href={docPath(lang, doc)} className="row-link">
        <NumberPlate doc={doc} lang={lang} />
        <span className="row-main">
          <span className="row-title" dir={textDir}><Highlight text={doc.title[lang]} q={q} /></span>
          {!brief && <span className="row-text" dir={textDir}><Highlight text={snippet(doc, q, lang)} q={q} /></span>}
          <span className="row-meta">
            {doc.reference && <span><bdi>{doc.reference}</bdi></span>}
            {topicName(doc, lang) && <span>{topicName(doc, lang)}</span>}
            {!brief && jobs.length > 0 && <span>{jobs.join(lang === "ar" ? "، " : ", ")}</span>}
            {doc.savedLang && <strong>{d.savedTag}</strong>}
          </span>
        </span>
      </Link>
    </li>
  );
}
