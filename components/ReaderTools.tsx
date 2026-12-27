"use client";
import { printArea } from "@/lib/browser";
import { t } from "@/lib/dictionary";
import type { Lang } from "@/lib/types";
import { Button } from "./Button";
import { CopyButton } from "./CopyButton";

export function ReaderTools({ lang, withNumber, onWithNumber, getText, getLink, rewriteOpen, onRewrite }: {
  lang: Lang; withNumber: boolean; onWithNumber: (on: boolean) => void;
  getText: () => string; getLink: () => string; rewriteOpen: boolean; onRewrite: () => void;
}) {
  const d = t(lang);
  return (
    <div className="tools no-print" role="group" aria-label={d.tools}>
      <Button aria-expanded={rewriteOpen} onClick={onRewrite}>{d.rewrite}</Button>
      <CopyButton look="line" lang={lang} getText={getText}>{d.copy}</CopyButton>
      <CopyButton look="line" lang={lang} getText={getLink}>{d.copyLink}</CopyButton>
      <Button look="line" onClick={() => printArea("document")}>{d.print}</Button>
      <label className="check">
        <input type="checkbox" checked={withNumber} onChange={(e) => onWithNumber(e.target.checked)} />
        {d.withNumber}
      </label>
    </div>
  );
}
