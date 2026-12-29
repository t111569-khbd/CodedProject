"use client";
import { useEffect, useRef, useState } from "react";
import { printArea } from "@/lib/browser";
import { t } from "@/lib/dictionary";
import { citation, partLabel, partLang } from "@/lib/format";
import { rewrite, STYLES, type Style } from "@/lib/rewrite";
import type { Doc, Lang } from "@/lib/types";
import { Button } from "./Button";
import { CopyButton } from "./CopyButton";
import { SelectField } from "./Field";

/** Separate frame that shows a rephrased copy. The original text is never changed. */
export function RewritePanel({ doc, lang, addNumber, onClose }: {
  doc: Doc; lang: Lang; addNumber: (text: string) => string; onClose: () => void;
}) {
  const d = t(lang);
  const langOf = (part: string) => partLang(doc, part === "memo" ? "memo" : "body", lang);
  const make = (style: Style, part: string) =>
    rewrite(part === "all" ? doc.body[lang] : part === "memo" ? doc.memo?.[lang] ?? [] : [doc.body[lang][Number(part)]], style, doc, langOf(part));
  const [style, setStyle] = useState<Style>("plain");
  const [part, setPart] = useState("all");
  const [text, setText] = useState(() => make("plain", "all"));
  const textLang = langOf(part);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  function choose(nextStyle: Style, nextPart: string) {
    setStyle(nextStyle);
    setPart(nextPart);
    setText(make(nextStyle, nextPart));
  }

  const parts = [
    { value: "all", label: d.wholeText },
    ...(doc.savedLang ? [] : doc.body[lang].map((_, i) => ({ value: String(i), label: partLabel(doc, i, lang) }))),
    ...(doc.memo ? [{ value: "memo", label: d.memo }] : []),
  ];

  return (
    <aside className="rewrite" aria-labelledby="rewrite-title">
      <div className="rewrite-head">
        <h2 id="rewrite-title" ref={heading} tabIndex={-1}>{d.rewriteTitle}</h2>
        <Button look="quiet" className="no-print" onClick={onClose}>{d.close}</Button>
      </div>
      <p className="rewrite-cite">{citation(doc, lang)}</p>
      <div className="rewrite-options no-print">
        <SelectField label={d.rewriteStyle} value={style} onChange={(v) => choose(v as Style, part)}
          options={STYLES.map((s) => ({ value: s, label: d.styles[s] }))} />
        <SelectField label={d.rewritePart} value={part} onChange={(v) => choose(style, v)} options={parts} />
      </div>
      <textarea className="no-print" aria-label={d.rewriteResult} dir={textLang === "ar" ? "rtl" : "ltr"} value={text} onChange={(e) => setText(e.target.value)} rows={14} />
      <div className="print-only pre" dir={textLang === "ar" ? "rtl" : "ltr"}>{text}</div>
      <p className="field-hint">{d.rewriteNote}</p>
      <div className="tools no-print">
        <CopyButton lang={lang} getText={() => addNumber(text)}>{d.copy}</CopyButton>
        <Button look="line" onClick={() => printArea("rewrite")}>{d.print}</Button>
      </div>
    </aside>
  );
}
